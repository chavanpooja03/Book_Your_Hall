"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function BookingRequestActions({ bookingId, onUpdated }: { bookingId: string; onUpdated?: (status: "CONFIRMED" | "REJECTED") => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showAcceptConfirm, setShowAcceptConfirm] = useState(false);

  async function updateStatus(status: "CONFIRMED" | "REJECTED") {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not update this request.");
      setShowAcceptConfirm(false);
      onUpdated?.(status);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update this request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="admin-request-actions">
        <button type="button" className="admin-approve" disabled={busy} onClick={() => setShowAcceptConfirm(true)}>{busy ? "Saving…" : "Accept"}</button>
        <button type="button" className="admin-reject" disabled={busy} onClick={() => updateStatus("REJECTED")}>Reject</button>
        {error && <span className="admin-action-error" role="alert">{error}</span>}
      </div>
      {showAcceptConfirm && <div className="admin-confirm-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setShowAcceptConfirm(false); }}>
        <section className="admin-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-confirm-title" aria-describedby="admin-confirm-description">
          <span className="admin-confirm-icon" aria-hidden="true">✓</span>
          <h2 id="admin-confirm-title">Accept this booking request?</h2>
          <p id="admin-confirm-description">This will confirm the booking for the selected date and session.</p>
          <div className="admin-confirm-actions">
            <button type="button" className="admin-confirm-cancel" disabled={busy} onClick={() => setShowAcceptConfirm(false)}>Cancel</button>
            <button type="button" className="admin-confirm-accept" disabled={busy} onClick={() => updateStatus("CONFIRMED")}>{busy ? "Confirming…" : "Yes, accept request"}</button>
          </div>
        </section>
      </div>}
    </>
  );
}
