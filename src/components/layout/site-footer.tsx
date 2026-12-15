import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="footer-brand" href="/">Saptpadi Mangal Karyalay</Link>
      <p>For weddings, gatherings, and the moments worth celebrating.</p>
      <span className="footer-note">© {new Date().getFullYear()} Saptpadi Mangal Karyalay</span>
    </footer>
  );
}
