import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="RadhaKrishnan Mangal Karyalay home">
        <span className="brand-mark" aria-hidden="true">R</span>
        <span className="brand-name">RadhaKrishnan <span>Mangal Karyalay</span></span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        <a href="#venue">The venue</a>
        <a href="#availability">Availability</a>
      </nav>
      <div className="header-actions">
        <Link className="header-link" href="/availability">Plan your event <span aria-hidden="true">↗</span></Link>
        <Link className="sign-in-button" href="/login">Sign in</Link>
      </div>
    </header>
  );
}
