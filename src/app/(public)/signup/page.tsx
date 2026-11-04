import Link from "next/link";

export const metadata = { title: "Create an account | RadhaKrishnan Mangal Karyalay" };

export default function SignupPage() {
  return (
    <section className="auth-page" aria-labelledby="signup-title">
      <div className="auth-card">
        <p className="eyebrow">Start planning</p>
        <h1 id="signup-title">Create your account</h1>
        <p className="auth-intro">Keep your event details and booking requests together.</p>
        <form className="auth-form">
          <label htmlFor="signup-name">Full name</label>
          <input id="signup-name" name="name" type="text" autoComplete="name" placeholder="Your name" required />
          <label htmlFor="signup-email">Email address</label>
          <input id="signup-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
          <label htmlFor="signup-password">Password</label>
          <input id="signup-password" name="password" type="password" autoComplete="new-password" placeholder="Create a password" minLength={8} required />
          <button className="button button-primary auth-submit" type="submit">Create account</button>
        </form>
        <p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p>
      </div>
    </section>
  );
}
