import Link from "next/link";
import { AccountMenu } from "@/components/auth/account-menu";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Saptpadi Mangal Karyalay home">
        <span className="brand-mark" aria-hidden="true">S</span>
        <span className="brand-name">Saptpadi <span>Mangal Karyalay</span></span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        <a href="#venue">The venue</a>
        <a href="#availability">Availability</a>
      </nav>
      <div className="header-actions">
        <Link className="header-link" href="/availability">Plan your event <span aria-hidden="true">↗</span></Link>
        <AccountMenu />
      </div>
    </header>
  );
}
