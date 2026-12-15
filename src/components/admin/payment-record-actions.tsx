"use client";

import { useState, type FormEvent } from "react";

type PaymentStatus = "UNPAID" | "PARTIALLY_PAID" | "PAID";
type PaymentSummary = { totalAmount: number; totalPaid: number; balanceAmount: number; paymentStatus: PaymentStatus };
type PaymentEntry = {
  _id: string;
  amount: number;
  paymentMethod: string;
  paymentType: string;
  paymentDate: string;
  transactionReference?: string;
  notes?: string;
  recordedBy?: { fullName?: string; name?: string; email?: string };
};

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function localDateValue() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function PaymentRecordActions({ bookingId, bookingReference }: { bookingId: string; bookingReference: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [payments, setPayments] = useState<PaymentEntry[]>([]);

  async function loadPayments() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/bookings/${bookingId}/payments`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not load payment history.");
      setSummary(result.booking);
      setPayments(result.payments ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load payment history.");
    } finally {
      setLoading(false);
    }
  }

  async function openDialog() {
    setOpen(true);
    await loadPayments();
  }

  async function recordPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const body = Object.fromEntries(form.entries());
    try {
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, bookingId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not record this payment.");
      await loadPayments();
      formElement.reset();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not record this payment.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button className="admin-payment-trigger" type="button" onClick={openDialog}>
        {summary?.paymentStatus === "PAID" ? "Payment history" : "Record payment"}
      </button>
      {open && <div className="admin-payment-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setOpen(false); }}>
        <section className="admin-payment-dialog" role="dialog" aria-modal="true" aria-labelledby={`payment-title-${bookingId}`}>
          <div className="admin-payment-dialog-heading">
            <div><p className="admin-eyebrow">BOOKING PAYMENT</p><h2 id={`payment-title-${bookingId}`}>Record offline payment</h2></div>
            <button type="button" className="admin-payment-close" aria-label="Close payment dialog" onClick={() => setOpen(false)}>×</button>
          </div>
          <p className="admin-payment-reference">Booking reference: {bookingReference}</p>
          {loading ? <p className="admin-payment-loading">Loading payment history…</p> : <>
            {summary && <div className="admin-payment-summary">
              <div><span>Booking total</span><strong>{money.format(summary.totalAmount)}</strong></div>
              <div><span>Paid</span><strong>{money.format(summary.totalPaid)}</strong></div>
              <div><span>Balance due</span><strong>{money.format(summary.balanceAmount)}</strong></div>
              <span className={`admin-payment-status status-${summary.paymentStatus.toLowerCase()}`}>{summary.paymentStatus.replaceAll("_", " ")}</span>
            </div>}

            {payments.length > 0 && <section className="admin-payment-history" aria-label="Payment history">
              <h3>Payment history</h3>
              {payments.map((payment) => <article key={payment._id}>
                <div><strong>{money.format(payment.amount)}</strong><span>{payment.paymentType} · {payment.paymentMethod.replaceAll("_", " ")}</span></div>
                <div><span>{new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(payment.paymentDate))}</span><small>Recorded by {payment.recordedBy?.fullName || payment.recordedBy?.name || payment.recordedBy?.email || "Admin"}</small></div>
                {payment.transactionReference && <small>Reference: {payment.transactionReference}</small>}
                {payment.notes && <p>{payment.notes}</p>}
              </article>)}
            </section>}

            {summary && summary.balanceAmount > 0 && <form className="admin-payment-form" onSubmit={recordPayment}>
              <h3>New payment</h3>
              <div className="admin-payment-fields">
                <label><span>Amount (₹)</span><input name="amount" type="number" min="0.01" max={summary.balanceAmount} step="0.01" required /></label>
                <label><span>Payment type</span><select name="paymentType" defaultValue="ADVANCE" required><option value="ADVANCE">Advance</option><option value="BALANCE">Balance</option><option value="FULL">Full</option></select></label>
                <label><span>Method</span><select name="paymentMethod" defaultValue="CASH" required><option value="CASH">Cash</option><option value="UPI">UPI</option><option value="BANK_TRANSFER">Bank transfer</option><option value="OTHER">Other</option></select></label>
                <label><span>Payment date</span><input name="paymentDate" type="date" defaultValue={localDateValue()} required /></label>
                <label className="admin-payment-field-wide"><span>Transaction reference</span><input name="transactionReference" type="text" maxLength={120} /></label>
                <label className="admin-payment-field-wide"><span>Payment proof URL or storage reference</span><input name="paymentProof" type="text" maxLength={2048} /></label>
                <label className="admin-payment-field-wide"><span>Notes</span><textarea name="notes" rows={2} maxLength={2000} /></label>
              </div>
              {error && <p className="admin-payment-error" role="alert">{error}</p>}
              <button className="admin-payment-submit" type="submit" disabled={saving}>{saving ? "Recording…" : "Save payment record"}</button>
            </form>}
            {summary?.balanceAmount === 0 && <p className="admin-payment-settled">This booking is fully paid.</p>}
          </>}
          {error && !summary && !loading && <p className="admin-payment-error" role="alert">{error}</p>}
        </section>
      </div>}
    </>
  );
}
