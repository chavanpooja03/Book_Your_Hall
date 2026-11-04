import Link from "next/link";

export const metadata = { title: "Sign in | RadhaKrishnan Mangal Karyalay" };

export default function LoginPage() {
  return (
    <section className="auth-page" aria-labelledby="login-title">
      <div className="auth-card">
        <p className="eyebrow">Welcome back</p>
        <h1 id="login-title">Sign in to your account</h1>
        <p className="auth-intro">Manage your celebration plans and booking requests.</p>
        <form className="auth-form">
          <label htmlFor="login-email">Email address</label>
          <input id="login-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
          <label htmlFor="login-password">Password</label>
          <input id="login-password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required />
          <button className="button button-primary auth-submit" type="submit">Sign in</button>
        </form>
        <p className="auth-switch">New to RadhaKrishnan? <Link href="/signup">Create an account</Link></p>
      </div>
    </section>
  );
}
