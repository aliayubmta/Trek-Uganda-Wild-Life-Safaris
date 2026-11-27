import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { notifications, siteSettings } from '../db/schema.ts';

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  channel: 'email' | 'admin_alert';
  relatedBookingRef?: string;
}

async function getSetting(key: string): Promise<string> {
  try {
    const rows = await db.select().from(siteSettings).where(eq(siteSettings.key, key)).limit(1);
    return rows[0]?.value || '';
  } catch {
    return '';
  }
}

export async function sendTransactionalNotification(input: SendEmailInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || 'Trek Uganda Wildlife Safaris <onboarding@resend.dev>';

  let status: 'sent' | 'simulated' | 'failed' = 'simulated';

  if (apiKey && input.to && !input.to.endsWith('.example')) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [input.to],
          subject: input.subject,
          html: input.html,
          text: input.text,
        }),
      });
      status = response.ok ? 'sent' : 'failed';
      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        console.error('Resend API returned non-OK:', response.status, errBody);
      }
    } catch (error) {
      console.error('Resend notification error:', error);
      status = 'failed';
    }
  }

  try {
    await db.insert(notifications).values({
      recipientEmail: input.to || 'unconfigured',
      subject: input.subject,
      channel: input.channel,
      status,
      relatedBookingRef: input.relatedBookingRef || null,
      payloadSummary: input.text.slice(0, 400),
    });
  } catch (error) {
    console.error('Failed to record notification audit log:', error);
  }
}

export async function notifyNewBookingOrEnquiry(params: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  reference: string;
  packageTitle: string;
  travelDate: string;
  travellersText: string;
  bookingType: 'enquiry' | 'payment';
  currency: string;
  estimatedTotal: string;
}) {
  const adminEmail =
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || (await getSetting('contact_email')) || 'admin@trekugandasafaris.example';

  const customerSubject =
    params.bookingType === 'enquiry'
      ? `Safari Enquiry Received (${params.reference}) – Trek Uganda Wildlife Safaris`
      : `Safari Booking Initiated (${params.reference}) – Trek Uganda Wildlife Safaris`;

  const customerText = [
    `Dear ${params.customerName},`,
    '',
    `Thank you for contacting Trek Uganda Wildlife Safaris.`,
    `Reference: ${params.reference}`,
    `Safari: ${params.packageTitle}`,
    `Preferred Date: ${params.travelDate}`,
    `Travellers: ${params.travellersText}`,
    `Estimated Total: ${params.currency} ${params.estimatedTotal}`,
    '',
    `Our safari specialists will respond promptly. For immediate assistance, reach us on WhatsApp at +256 779 026325.`,
  ].join('\n');

  await sendTransactionalNotification({
    to: params.customerEmail,
    subject: customerSubject,
    text: customerText,
    html: `<div style="font-family:sans-serif;color:#1B2921;line-height:1.6;">
      <h2 style="color:#102D22;">Trek Uganda Wildlife Safaris</h2>
      <p>Dear ${escapeHtml(params.customerName)},</p>
      <p>Thank you for reaching out to us. We have recorded your ${params.bookingType === 'enquiry' ? 'safari enquiry' : 'booking request'}.</p>
      <ul>
        <li><strong>Reference:</strong> ${escapeHtml(params.reference)}</li>
        <li><strong>Package:</strong> ${escapeHtml(params.packageTitle)}</li>
        <li><strong>Preferred Date:</strong> ${escapeHtml(params.travelDate)}</li>
        <li><strong>Travellers:</strong> ${escapeHtml(params.travellersText)}</li>
        <li><strong>Estimated Total:</strong> ${escapeHtml(params.currency)} ${escapeHtml(params.estimatedTotal)}</li>
      </ul>
      <p>You can also speak directly with our team on WhatsApp: <strong>+256 779 026325</strong>.</p>
    </div>`,
    channel: 'email',
    relatedBookingRef: params.reference,
  });

  await sendTransactionalNotification({
    to: adminEmail,
    subject: `New Safari ${params.bookingType === 'enquiry' ? 'Enquiry' : 'Booking'}: ${params.reference}`,
    text: `Customer: ${params.customerName} (${params.customerEmail}, ${params.customerPhone}) | Package: ${params.packageTitle} | Date: ${params.travelDate} | Total: ${params.currency} ${params.estimatedTotal}`,
    html: `<p><strong>New ${params.bookingType === 'enquiry' ? 'Enquiry' : 'Online Booking'} (${escapeHtml(params.reference)})</strong></p>
      <p>Guest: ${escapeHtml(params.customerName)} (${escapeHtml(params.customerEmail)} / ${escapeHtml(params.customerPhone)})</p>
      <p>Package: ${escapeHtml(params.packageTitle)} on ${escapeHtml(params.travelDate)} (${escapeHtml(params.travellersText)})</p>`,
    channel: 'admin_alert',
    relatedBookingRef: params.reference,
  });
}

export async function notifyBookingConfirmed(params: {
  customerName: string;
  customerEmail: string;
  reference: string;
  packageTitle: string;
  travelDate: string;
  currency: string;
  amount: string;
  paymentRef?: string;
}) {
  const subject = `Booking Confirmed (${params.reference}) – Trek Uganda Wildlife Safaris`;
  const text = [
    `Dear ${params.customerName},`,
    '',
    `Your safari booking (${params.reference}) is now CONFIRMED.`,
    `Package: ${params.packageTitle}`,
    `Travel Date: ${params.travelDate}`,
    params.paymentRef
      ? `Verified Payment: ${params.currency} ${params.amount} (Ref: ${params.paymentRef})`
      : `Agreed Estimate: ${params.currency} ${params.amount}`,
    '',
    `We look forward to welcoming you to Uganda. Questions? WhatsApp +256 779 026325.`,
  ].join('\n');

  await sendTransactionalNotification({
    to: params.customerEmail,
    subject,
    text,
    html: `<div style="font-family:sans-serif;color:#1B2921;line-height:1.6;">
      <h2 style="color:#102D22;">Booking Confirmed – ${escapeHtml(params.reference)}</h2>
      <p>Dear ${escapeHtml(params.customerName)},</p>
      <p>Your journey with <strong>Trek Uganda Wildlife Safaris</strong> is confirmed.</p>
      <ul>
        <li><strong>Package:</strong> ${escapeHtml(params.packageTitle)}</li>
        <li><strong>Travel Date:</strong> ${escapeHtml(params.travelDate)}</li>
        <li><strong>Total:</strong> ${escapeHtml(params.currency)} ${escapeHtml(params.amount)}</li>
        ${params.paymentRef ? `<li><strong>Payment Reference:</strong> ${escapeHtml(params.paymentRef)}</li>` : ''}
      </ul>
      <p>Our Kampala & field logistics team is at your service on WhatsApp: <strong>+256 779 026325</strong>.</p>
    </div>`,
    channel: 'email',
    relatedBookingRef: params.reference,
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
