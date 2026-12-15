import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Sign in | Saptpadi Mangal Karyalay" };

export default function LoginPage() {
  return (
    <section className="auth-page" aria-labelledby="login-title">
      <div className="auth-card">
        <p className="eyebrow">Welcome back</p>
        <h1 id="login-title">Sign in to your account</h1>
        <p className="auth-intro">Manage your celebration plans and booking requests.</p>
        <AuthForm mode="login" />
        <p className="auth-switch">New to Saptpadi? <Link href="/signup">Create an account</Link></p>
      </div>
    </section>
  );
}
