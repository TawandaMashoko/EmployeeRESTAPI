"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { auth } from "@/lib/auth";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/employees", label: "Employees" },
  { href: "/leads", label: "Leads" },
];

export default function TopNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // read user once on mount (avoids SSR mismatch)
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<"admin" | "user" | null>(null);
  useEffect(() => {
    setUserEmail(auth.user?.email ?? null);
    setUserRole(auth.user?.role ?? null);
  }, []);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  const logout = () => {
    auth.logout();
    window.location.href = "/"; // hard redirect to clear client state
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#1a2346] bg-[#0f162e]/80 backdrop-blur">
      <div className="container flex items-center justify-between gap-3">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 py-3">
          <div className="h-8 w-8 rounded-md bg-[var(--brand)]"></div>
          <span className="font-extrabold tracking-tight">KamstarTech</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-3 py-2 rounded-md text-sm transition-colors ${
                isActive(l.href)
                  ? "bg-[#172147] text-white"
                  : "text-[var(--muted)] hover:text-white"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div className="hidden md:flex items-center gap-2">
          {userEmail ? (
            <>
              <span className="subtle text-sm">
                {userEmail} {userRole ? `• ${userRole}` : ""}
              </span>
              <button className="btn ghost" onClick={logout}>Logout</button>
            </>
          ) : (
            <Link href="/login" className="btn ghost">Login</Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden btn ghost px-3 py-2"
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
        >
          ☰
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-[#1a2346]">
          <div className="container py-2 flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`px-3 py-2 rounded-md text-sm ${
                  isActive(l.href)
                    ? "bg-[#172147] text-white"
                    : "text-[var(--muted)] hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            ))}
            {userEmail ? (
              <button onClick={() => { setOpen(false); logout(); }} className="btn mt-2">
                Logout
              </button>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)} className="btn mt-2">
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
