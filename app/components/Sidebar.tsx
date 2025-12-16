"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActiveTrip } from "@/app/hooks/useActiveTrip";

const navItems = [
  { href: "/trips", label: "Trips", badge: "Live" },
  { href: "/expenses", label: "Expenses", badge: "Live" },
  { href: "/itinerary", label: "Itinerary", badge: "Soon" },
  { href: "/packing", label: "Packing lists", badge: "Soon" },
];

const Sidebar = () => {
  const pathname = usePathname();
  const { activeTrip, isLoading } = useActiveTrip();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  const activeLabel = isLoading
    ? "Loading…"
    : activeTrip
      ? activeTrip.title
      : "No active trip";

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-3 md:hidden">
        <Link href="/" className="flex items-center gap-2">
          <span className="h-8 w-8 rounded-full bg-sky-500" />
          <span className="text-sm font-semibold tracking-tight text-slate-50">
            Tripboard
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-md border border-slate-700 px-3 py-1 text-xs text-slate-100"
        >
          Menu
        </button>
      </div>

      {/* Overlay backdrop on mobile */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={[
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800 bg-slate-950 px-4 py-6 transition-transform md:static md:translate-x-0 md:h-screen",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        ].join(" ")}
      >
        <Link
          href="/"
          className="mb-3 hidden md:flex items-center gap-2 hover:cursor-pointer"
        >
          <span className="h-8 w-8 rounded-full bg-sky-500" />
          <span className="text-sm font-semibold tracking-tight text-slate-50">
            Tripboard
          </span>
        </Link>

        <h4 className="text-[14px] py-3 border-y border-slate-800">
          Active Trip -{" "}
          <span className={activeTrip ? "text-emerald-300" : "text-slate-400"}>
            {activeLabel}
          </span>
        </h4>

        <nav className="flex-1 space-y-1 pt-3 text-sm">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={[
                  "flex items-center justify-between rounded-md px-3 py-2 transition",
                  active
                    ? "bg-slate-800 text-slate-50"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white",
                ].join(" ")}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={
                      item.badge === "Live"
                        ? "rounded-full bg-emerald-500/10 px-2 text-[10px] font-medium text-emerald-300"
                        : "rounded-full bg-slate-700/40 px-2 text-[10px] font-medium text-slate-300"
                    }
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-slate-800 pt-4 text-xs text-slate-500">
          <p>Google sign‑in coming soon.</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
