import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, Loader2, ShieldCheck, XCircle } from 'lucide-react';

interface PaymentLookup {
  txRef: string;
  status: string;
  amount: string;
  currency: string;
  paymentMethod: string | null;
  bookingReference: string;
  bookingStatus: string;
  packageTitle: string;
  travelDate: string;
  gatewayConfigured: boolean;
}

export function PaymentVerifyPage() {
  const [searchParams] = useSearchParams();
  const txRef = searchParams.get('tx_ref') || '';
  const transactionId = searchParams.get('transaction_id') || '';
  const mode = searchParams.get('mode') || '';

  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [record, setRecord] = useState<PaymentLookup | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sandboxMethod, setSandboxMethod] = useState('Visa / Mastercard (Test)');

  useEffect(() => {
    if (!txRef) {
      setLoading(false);
      setError('Missing transaction reference.');
      return;
    }

    let active = true;
    const loadAndVerify = async () => {
      try {
        const lookupRes = await fetch(`/api/payments/status/${encodeURIComponent(txRef)}`);
        if (!lookupRes.ok) throw new Error('Payment transaction not found.');
        const lookupData = (await lookupRes.json()) as PaymentLookup;
        if (!active) return;
        setRecord(lookupData);

        // If returning from Flutterwave hosted checkout with transaction_id, verify on server immediately
        if (transactionId && lookupData.status === 'pending') {
          setVerifying(true);
          const vRes = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ txRef, transactionId }),
          });
          const vData = await vRes.json();
          if (active && vRes.ok) {
            setRecord((prev) =>
              prev
                ? {
                    ...prev,
                    status: vData.status,
                    bookingStatus: vData.bookingStatus,
                    paymentMethod: vData.paymentMethod,
                  }
                : prev
            );
          }
        }
      } catch (err: unknown) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load payment.');
      } finally {
        if (active) {
          setLoading(false);
          setVerifying(false);
        }
      }
    };

    void loadAndVerify();
    return () => {
      active = false;
    };
  }, [txRef, transactionId]);

  const handleSandboxConfirm = async (outcome: 'successful' | 'failed') => {
    setVerifying(true);
    setError(null);
    try {
      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          txRef,
          sandboxOutcome: outcome,
          sandboxMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed.');
      setRecord((prev) =>
        prev
          ? {
              ...prev,
              status: data.status,
              bookingStatus: data.bookingStatus,
              paymentMethod: data.paymentMethod,
            }
          : prev
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-32 pb-20 min-h-screen bg-[#F5F2E9] flex flex-col items-center justify-center px-4">
        <Loader2 className="w-8 h-8 text-[#102D22] animate-spin mb-3" />
        <p className="text-sm text-[#1B2921]/80">Checking payment transaction with server...</p>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="pt-32 pb-20 min-h-screen bg-[#F5F2E9] px-4">
        <div className="max-w-lg mx-auto bg-white rounded-xl p-8 border border-[#102D22]/10 text-center space-y-4">
          <XCircle className="w-12 h-12 text-red-700 mx-auto" />
          <h1 className="font-display text-2xl font-semibold text-[#102D22]">
            Transaction Verification Error
          </h1>
          <p className="text-sm text-[#1B2921]/80">{error || 'Unable to verify payment.'}</p>
          <Link
            to="/book"
            className="inline-block px-5 py-2.5 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold"
          >
            Return to Booking
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 min-h-screen bg-[#F5F2E9] px-4">
      <div className="max-w-xl mx-auto bg-white rounded-xl p-8 border border-[#102D22]/15 shadow-sm space-y-6">
        {record.status === 'pending' && (mode === 'sandbox_test' || !record.gatewayConfigured) ? (
          <>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#183D2E]">
              <ShieldCheck className="w-4 h-4 text-[#D6A84E]" />
              Flutterwave Sandbox Test Checkout
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#102D22]">
              Complete Test Payment
            </h1>
            <p className="text-sm text-[#1B2921]/80 leading-relaxed">
              Live Flutterwave merchant keys (<code className="text-xs">FLW_SECRET_KEY</code>) are not configured in this environment, so checkout runs in server-verified test mode. Choose a test payment method and verify the server-side booking update below.
            </p>

            <div className="bg-[#F5F2E9] rounded-lg p-4 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#1B2921]/70">Booking Reference</span>
                <span className="font-mono-tabular font-semibold">{record.bookingReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#1B2921]/70">Safari Package</span>
                <span className="font-medium text-right">{record.packageTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#1B2921]/70">Amount Due</span>
                <span className="font-mono-tabular font-semibold text-[#102D22]">
                  {record.currency} {Number(record.amount).toLocaleString()}
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="sb-method" className="block text-xs font-semibold text-[#102D22] mb-1.5">
                Test Payment Method
              </label>
              <select
                id="sb-method"
                value={sandboxMethod}
                onChange={(e) => setSandboxMethod(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg"
              >
                <option value="Visa / Mastercard (Test)">Visa / Mastercard (Test)</option>
                <option value="MTN Mobile Money Uganda (Test)">MTN Mobile Money Uganda (Test)</option>
                <option value="Airtel Money Uganda (Test)">Airtel Money Uganda (Test)</option>
              </select>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={verifying}
                onClick={() => handleSandboxConfirm('successful')}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold hover:bg-[#183D2E] disabled:opacity-60"
              >
                <CreditCard className="w-4 h-4 text-[#D6A84E]" />
                {verifying ? 'Verifying on Server...' : 'Verify Successful Test Payment'}
              </button>
              <button
                type="button"
                disabled={verifying}
                onClick={() => handleSandboxConfirm('failed')}
                className="px-4 py-3 rounded border border-red-300 text-red-700 text-sm font-semibold hover:bg-red-50 disabled:opacity-60"
              >
                Simulate Failed
              </button>
            </div>
          </>
        ) : record.status === 'successful' ? (
          <div className="text-center space-y-5">
            <CheckCircle2 className="w-14 h-14 text-[#183D2E] mx-auto" />
            <p className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[#183D2E]">
              Server-Verified Payment · {record.txRef}
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#102D22]">
              Safari Booking Confirmed
            </h1>
            <p className="text-sm text-[#1B2921]/80 leading-relaxed">
              Your payment of{' '}
              <strong className="font-mono-tabular">
                {record.currency} {Number(record.amount).toLocaleString()}
              </strong>{' '}
              has been verified on our server and confirmation notifications have been generated.
            </p>
            <div className="bg-[#F5F2E9] rounded-lg p-4 text-left text-sm space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#1B2921]/70">Booking Reference</span>
                <span className="font-mono-tabular font-semibold">{record.bookingReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#1B2921]/70">Package</span>
                <span className="font-medium text-right">{record.packageTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#1B2921]/70">Travel Date</span>
                <span>{record.travelDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#1B2921]/70">Payment Method</span>
                <span>{record.paymentMethod || 'Flutterwave'}</span>
              </div>
            </div>
            <Link
              to="/"
              className="inline-block px-6 py-3 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold"
            >
              Return to Homepage
            </Link>
          </div>
        ) : (
          <div className="text-center space-y-4">
            <XCircle className="w-12 h-12 text-red-700 mx-auto" />
            <h1 className="font-display text-2xl font-semibold text-[#102D22]">
              Payment Not Completed ({record.status})
            </h1>
            <p className="text-sm text-[#1B2921]/80">
              Booking <strong>{record.bookingReference}</strong> remains saved as pending. You may retry payment or contact us on WhatsApp (+256 779 026325).
            </p>
            <Link
              to="/book"
              className="inline-block px-5 py-2.5 rounded bg-[#102D22] text-[#F5F2E9] text-sm font-semibold"
            >
              Return to Booking
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
