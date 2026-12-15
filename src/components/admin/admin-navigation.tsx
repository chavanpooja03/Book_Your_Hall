"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNavigation() {
  const pathname = usePathname();
  return (
    <nav className="admin-nav" aria-label="Admin navigation">
      <Link href="/admin/dashboard" className={pathname === "/admin/dashboard" ? "is-active" : ""}>
        <span aria-hidden="true">⌂</span> Overview
      </Link>
      <Link href="/admin/dashboard/requests" className={pathname.startsWith("/admin/dashboard/requests") ? "is-active" : ""}>
        <span aria-hidden="true">▤</span> All Bookings
      </Link>
    </nav>
  );
}
