"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function EmailVerificationForm({ initialEmail = "" }: { initialEmail?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [pending, setPending] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, otp }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(true);
        setMessage(result.error ?? "Could not verify your email. Please try again.");
        return;
      }
      setError(false);
      setMessage(result.message ?? "Email verified successfully");
      router.push("/");
      router.refresh();
    } catch {
      setError(true);
      setMessage("We couldn’t reach the server. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  async function resendCode() {
    setResending(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      setError(!response.ok);
      setMessage(result.error ?? result.message ?? "Could not request another code.");
    } catch {
      setError(true);
      setMessage("We couldn’t reach the server. Check your connection and try again.");
    } finally {
      setResending(false);
    }
  }

  return (
    <>
      <form className="auth-form" onSubmit={submit}>
        <label htmlFor="verification-email">Email address</label>
        <input
          id="verification-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <label htmlFor="verification-otp">6-digit verification code</label>
        <input
          id="verification-otp"
          name="otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          placeholder="000000"
          value={otp}
          onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
          required
        />
        <button className="button button-primary auth-submit" type="submit" disabled={pending}>
          {pending ? "Verifying…" : "Verify email"}
        </button>
        {message && <p className={`auth-message${error ? " is-error" : " is-success"}`} role={error ? "alert" : "status"}>{message}</p>}
      </form>
      <button className="auth-resend" type="button" onClick={resendCode} disabled={resending || !email}>
        {resending ? "Sending…" : "Resend code"}
      </button>
    </>
  );
}
