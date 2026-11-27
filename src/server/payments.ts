import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { bookings, customers, payments } from '../db/schema.ts';
import { notifyBookingConfirmed } from './notifications.ts';

export function isFlutterwaveConfigured(): boolean {
  return Boolean(process.env.FLW_SECRET_KEY && process.env.FLW_SECRET_KEY.trim().length > 0);
}

export async function initiateFlutterwavePayment(params: {
  bookingId: string;
  appUrl: string;
}) {
  const bookingRows = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, params.bookingId))
    .limit(1);

  if (bookingRows.length === 0) {
    throw new Error('Booking not found.');
  }

  const booking = bookingRows[0];
  const customerRows = await db
    .select()
    .from(customers)
    .where(eq(customers.id, booking.customerId))
    .limit(1);

  if (customerRows.length === 0) {
    throw new Error('Customer record not found.');
  }

  const customer = customerRows[0];
  const amountNum = Number(booking.estimatedTotal);
  if (!Number.isFinite(amountNum) || amountNum <= 0) {
    throw new Error('Custom quote packages require an agreed quote amount before online payment.');
  }

  const txRef = `TUG-${booking.reference}-${Date.now()}`;
  const currency = booking.currency === 'UGX' ? 'UGX' : 'USD';

  const [paymentRow] = await db
    .insert(payments)
    .values({
      bookingId: booking.id,
      txRef,
      provider: 'flutterwave',
      amount: amountNum.toFixed(2),
      currency,
      status: 'pending',
      customerEmail: customer.email,
    })
    .returning();

  await db
    .update(bookings)
    .set({ status: 'pending_payment', updatedAt: new Date() })
    .where(eq(bookings.id, booking.id));

  const flwSecret = process.env.FLW_SECRET_KEY?.trim();
  const redirectUrl = `${params.appUrl.replace(/\/$/, '')}/payment/verify?booking=${encodeURIComponent(
    booking.reference
  )}&tx_ref=${encodeURIComponent(txRef)}`;

  if (!flwSecret) {
    return {
      mode: 'sandbox_test' as const,
      paymentId: paymentRow.id,
      txRef,
      checkoutUrl: `/payment/verify?booking=${encodeURIComponent(
        booking.reference
      )}&tx_ref=${encodeURIComponent(txRef)}&mode=sandbox_test`,
    };
  }

  const response = await fetch('https://api.flutterwave.com/v3/payments', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${flwSecret}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      tx_ref: txRef,
      amount: amountNum,
      currency,
      redirect_url: redirectUrl,
      payment_options: currency === 'UGX' ? 'card,mobilemoneyuganda' : 'card,mobilemoneyuganda',
      customer: {
        email: customer.email,
        phonenumber: customer.phone,
        name: customer.fullName,
      },
      customizations: {
        title: 'Trek Uganda Wildlife Safaris',
        description: `${booking.packageTitleSnapshot} (${booking.reference})`,
      },
      meta: {
        booking_id: booking.id,
        booking_reference: booking.reference,
      },
    }),
  });

  const payload = (await response.json()) as {
    status?: string;
    message?: string;
    data?: { link?: string };
  };

  if (!response.ok || payload.status !== 'success' || !payload.data?.link) {
    await db
      .update(payments)
      .set({ status: 'failed', rawResponse: payload as Record<string, unknown> })
      .where(eq(payments.id, paymentRow.id));
    throw new Error(payload.message || 'Unable to initiate Flutterwave checkout.');
  }

  return {
    mode: 'flutterwave_live' as const,
    paymentId: paymentRow.id,
    txRef,
    checkoutUrl: payload.data.link,
  };
}

export async function verifyFlutterwaveTransaction(params: {
  txRef: string;
  transactionId?: string;
  sandboxOutcome?: 'successful' | 'failed';
  sandboxMethod?: string;
}) {
  const paymentRows = await db
    .select()
    .from(payments)
    .where(eq(payments.txRef, params.txRef))
    .limit(1);

  if (paymentRows.length === 0) {
    throw new Error('Payment reference not found.');
  }

  const payment = paymentRows[0];
  const bookingRows = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, payment.bookingId))
    .limit(1);

  if (bookingRows.length === 0) {
    throw new Error('Associated booking not found.');
  }

  const booking = bookingRows[0];
  const customerRows = await db
    .select()
    .from(customers)
    .where(eq(customers.id, booking.customerId))
    .limit(1);
  const customer = customerRows[0];

  if (payment.status === 'successful') {
    return {
      verified: true,
      status: 'successful',
      payment,
      booking,
    };
  }

  const flwSecret = process.env.FLW_SECRET_KEY?.trim();

  if (!flwSecret) {
    // Sandbox test mode when FLW_SECRET_KEY is not yet configured in environment
    const outcome = params.sandboxOutcome === 'failed' ? 'failed' : 'successful';
    const simTxId = `SANDBOX-${Date.now()}`;

    const [updatedPayment] = await db
      .update(payments)
      .set({
        status: outcome,
        flwTransactionId: simTxId,
        paymentMethod: params.sandboxMethod || 'Test Card / Mobile Money (Sandbox)',
        verifiedAt: outcome === 'successful' ? new Date() : null,
        rawResponse: {
          mode: 'sandbox_test',
          outcome,
          note: 'Simulated test-mode verification because FLW_SECRET_KEY is not configured.',
        },
      })
      .where(eq(payments.id, payment.id))
      .returning();

    const nextBookingStatus = outcome === 'successful' ? 'confirmed' : 'pending_payment';
    const [updatedBooking] = await db
      .update(bookings)
      .set({ status: nextBookingStatus, updatedAt: new Date() })
      .where(eq(bookings.id, booking.id))
      .returning();

    if (outcome === 'successful' && customer) {
      await notifyBookingConfirmed({
        customerName: customer.fullName,
        customerEmail: customer.email,
        reference: booking.reference,
        packageTitle: booking.packageTitleSnapshot,
        travelDate: booking.travelDate,
        currency: payment.currency,
        amount: payment.amount,
        paymentRef: payment.txRef,
      });
    }

    return {
      verified: outcome === 'successful',
      status: outcome,
      mode: 'sandbox_test' as const,
      payment: updatedPayment,
      booking: updatedBooking,
    };
  }

  // Real Flutterwave server-side verification
  const verifyUrl = params.transactionId
    ? `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(params.transactionId)}/verify`
    : `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(params.txRef)}`;

  const response = await fetch(verifyUrl, {
    headers: {
      Authorization: `Bearer ${flwSecret}`,
      'Content-Type': 'application/json',
    },
  });

  const payload = (await response.json()) as {
    status?: string;
    message?: string;
    data?: {
      id?: number;
      tx_ref?: string;
      amount?: number;
      currency?: string;
      status?: string;
      payment_type?: string;
    };
  };

  const data = payload.data;
  const isAmountValid = data && Number(data.amount) >= Number(payment.amount);
  const isCurrencyValid = data && data.currency === payment.currency;
  const isRefValid = data && data.tx_ref === payment.txRef;
  const isSuccessful =
    response.ok &&
    payload.status === 'success' &&
    data?.status === 'successful' &&
    isAmountValid &&
    isCurrencyValid &&
    isRefValid;

  const finalStatus = isSuccessful ? 'successful' : 'failed';

  const [updatedPayment] = await db
    .update(payments)
    .set({
      status: finalStatus,
      flwTransactionId: data?.id ? String(data.id) : params.transactionId || null,
      paymentMethod: data?.payment_type || 'flutterwave',
      verifiedAt: isSuccessful ? new Date() : null,
      rawResponse: payload as Record<string, unknown>,
    })
    .where(eq(payments.id, payment.id))
    .returning();

  const [updatedBooking] = await db
    .update(bookings)
    .set({
      status: isSuccessful ? 'confirmed' : 'pending_payment',
      updatedAt: new Date(),
    })
    .where(eq(bookings.id, booking.id))
    .returning();

  if (isSuccessful && customer) {
    await notifyBookingConfirmed({
      customerName: customer.fullName,
      customerEmail: customer.email,
      reference: booking.reference,
      packageTitle: booking.packageTitleSnapshot,
      travelDate: booking.travelDate,
      currency: payment.currency,
      amount: payment.amount,
      paymentRef: payment.txRef,
    });
  }

  return {
    verified: isSuccessful,
    status: finalStatus,
    mode: 'flutterwave_live' as const,
    payment: updatedPayment,
    booking: updatedBooking,
  };
}

export function verifyWebhookSignature(signatureHeader: string | undefined): boolean {
  const secretHash = process.env.FLW_SECRET_HASH?.trim();
  if (!secretHash || !signatureHeader) {
    return false;
  }
  const expected = Buffer.from(secretHash, 'utf8');
  const received = Buffer.from(signatureHeader, 'utf8');
  if (expected.length !== received.length) {
    return false;
  }
  return crypto.timingSafeEqual(expected, received);
}
