"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

type AccountUser = { fullName?: string; name?: string; email?: string; role?: "user" | "admin" };

export function AccountMenu({ variant = "default" }: { variant?: "default" | "compact" }) {
  const [user, setUser] = useState<AccountUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => response.ok ? (await response.json()).user as AccountUser : null)
      .then((account) => { if (active) setUser(account); })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [pathname]);

  async function logout() {
    setLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) return;
      setUser(null);
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  if (loading) return <div className={`account-menu account-menu--${variant}`} aria-hidden="true" />;
  if (!user) return <Link className="sign-in-button" href={`/login?next=${encodeURIComponent(pathname || "/")}`}>Sign in</Link>;

  const displayName = user.fullName?.trim() || user.name?.trim() || "Account";
  const initial = displayName.slice(0, 1).toUpperCase();

  return (
    <div className={`account-menu account-menu--${variant}`}>
      <span className="account-avatar" aria-hidden="true">{initial}</span>
      <span className="account-identity"><strong>{displayName}</strong><small>{user.email}</small></span>
      {user.role === "admin" && <Link className="account-admin-link" href="/admin/dashboard">Admin dashboard</Link>}
      <button className="account-logout" type="button" onClick={logout} disabled={loggingOut}>
        {loggingOut ? "Signing out…" : "Log out"}
      </button>
    </div>
  );
}
