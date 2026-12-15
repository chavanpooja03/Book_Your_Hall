"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type AuthFormProps = { mode: "login" | "signup" };

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(true);
        setMessage(result.error ?? "Unable to continue. Please try again.");
        if (result.email && ["EMAIL_NOT_VERIFIED", "VERIFICATION_EMAIL_UNAVAILABLE"].includes(result.code)) {
          setVerificationEmail(result.email);
        }
        return;
      }
      setError(false);
      setMessage(result.message ?? "Signed in successfully");
      if (mode === "signup") {
        router.push(`/verify-email?email=${encodeURIComponent(result.email)}`);
        return;
      }
      router.push(result.user?.role === "admin" ? "/admin/dashboard" : "/dashboard");
      router.refresh();
    } catch {
      setError(true);
      setMessage("We couldn’t reach the server. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      {mode === "signup" && <>
        <label htmlFor="signup-name">Full name</label>
        <input id="signup-name" name="fullName" type="text" autoComplete="name" placeholder="Your name" minLength={2} maxLength={120} required />
      </>}
      <label htmlFor={`${mode}-email`}>Email address</label>
      <input id={`${mode}-email`} name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required />
      {mode === "signup" && <>
        <label htmlFor="signup-mobile">Mobile number <span>(optional)</span></label>
        <input id="signup-mobile" name="mobileNumber" type="tel" autoComplete="tel" placeholder="Your mobile number" maxLength={32} />
      </>}
      <label htmlFor={`${mode}-password`}>Password</label>
      <input id={`${mode}-password`} name="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder={mode === "signup" ? "Create a password" : "Enter your password"} minLength={mode === "signup" ? 8 : undefined} maxLength={72} required />
      <button className="button button-primary auth-submit" type="submit" disabled={pending}>
        {pending ? (mode === "signup" ? "Creating account…" : "Signing in…") : (mode === "signup" ? "Create account" : "Sign in")}
      </button>
      {message && <p className={`auth-message${error ? " is-error" : " is-success"}`} role={error ? "alert" : "status"}>{message}</p>}
      {verificationEmail && <p className="auth-verification-link"><Link href={`/verify-email?email=${encodeURIComponent(verificationEmail)}`}>Continue to email verification</Link></p>}
    </form>
  );
}
