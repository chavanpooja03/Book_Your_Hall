import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Create an account | Saptpadi Mangal Karyalay" };

export default function SignupPage() {
  return (
    <section className="auth-page" aria-labelledby="signup-title">
      <div className="auth-card">
        <p className="eyebrow">Start planning</p>
        <h1 id="signup-title">Create your account</h1>
        <p className="auth-intro">Create an account to get started. We’ll email you a verification code.</p>
        <AuthForm mode="signup" />
        <p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p>
      </div>
    </section>
  );
}
