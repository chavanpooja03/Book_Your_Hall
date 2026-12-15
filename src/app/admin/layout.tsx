import Link from "next/link";
import { redirect } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { AdminNavigation } from "@/components/admin/admin-navigation";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await connectToDatabase();
  let user;
  try {
    user = await requireUser();
  } catch {
    redirect("/login?next=/admin/dashboard");
  }
  if (user.role !== "admin") redirect("/dashboard");

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <Link href="/admin/dashboard" className="admin-brand">
          <span className="admin-brand-mark">S</span>
          <span>Saptpadi <small>Mangal Karyalay</small></span>
        </Link>
        <p className="admin-nav-label">MANAGEMENT</p>
        <AdminNavigation />
        <div className="admin-sidebar-note"><span>✦</span><p>Every celebration starts with a warm welcome.</p></div>
        <Link className="admin-back-link" href="/">← View hall website</Link>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar"><span>Hall administration</span><span className="admin-account"><i /> Administrator</span></header>
        {children}
      </div>
    </div>
  );
}
