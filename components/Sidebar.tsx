"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearSession, getAdmin } from "../utils/api";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/applications", label: "Applications" },
  { href: "/dashboard/payments", label: "Payments" },
  { href: "/dashboard/queries", label: "Queries" },
  { href: "/dashboard/packages", label: "Packages" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const admin = getAdmin();

  async function logout() {
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/logout`,
        { method: "POST", credentials: "include" }
      );
    } finally {
      clearSession();
      router.replace("/login");
    }
  }

  return (
    <aside className="flex min-h-screen w-60 shrink-0 flex-col bg-[#0B2545] px-4 py-6">
      <Link href="/dashboard" className="px-2 text-xl font-extrabold tracking-tight text-white">
        Travelza<span className="text-[#F4A261]">.</span>
      </Link>
      <p className="mt-1 px-2 text-[11px] text-white/50">Admin panel</p>

      <nav className="mt-8 flex flex-col gap-1">
        {links.map((l) => {
          const active =
            l.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-2.5 text-[13px] font-semibold transition-colors ${
                active
                  ? "bg-[#F4A261] text-[#0B2545]"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-white/10 pt-4">
        <p className="px-2 text-[12px] font-semibold text-white">
          {admin?.name || "Admin"}
        </p>
        <p className="px-2 text-[11px] text-white/50">{admin?.email || ""}</p>
        <button
          onClick={logout}
          className="mt-3 w-full rounded-lg border border-white/20 px-3 py-2 text-[12px] font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
