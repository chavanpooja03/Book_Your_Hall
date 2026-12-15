import Link from "next/link";
import { EmailVerificationForm } from "@/components/auth/email-verification-form";

export const metadata = { title: "Verify your email | Saptpadi Mangal Karyalay" };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const params = await searchParams;
  const initialEmail = typeof params.email === "string" ? params.email : "";

  return (
    <section className="auth-page" aria-labelledby="verify-email-title">
      <div className="auth-card">
        <p className="eyebrow">One more step</p>
        <h1 id="verify-email-title">Verify your email</h1>
        <p className="auth-intro">Enter the 6-digit code we emailed you. The code expires after 5 minutes.</p>
        <EmailVerificationForm initialEmail={initialEmail} />
        <p className="auth-switch">Need to use another account? <Link href="/signup">Create an account</Link></p>
      </div>
    </section>
  );
}
