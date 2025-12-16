"use client";

import Link from "next/link";
import { useActiveTrip } from "@/app/hooks/useActiveTrip";

export type Crumb = {
  label: string;
  href?: string;
};

type BreadcrumbsProps = {
  items: Crumb[];
};

const Breadcrumbs = ({ items }: BreadcrumbsProps) => {
  const { activeTrip } = useActiveTrip();
  return (
    <nav className="flex items-center gap-1 text-xs text-slate-400">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        const content =
          item.href && !isLast ? (
            <Link href={item.href} className="hover:text-slate-100">
              {item.label}
            </Link>
          ) : (
            <span className={isLast ? "text-slate-200" : ""}>{item.label}</span>
          );

        return (
          <span
            key={`${item.label}-${idx}`}
            className="flex items-center gap-1"
          >
            {content}
            {activeTrip && item.label === activeTrip.title && (
              <span className="rounded-full border border-emerald-700 bg-emerald-900/40 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-emerald-200">
                Active
              </span>
            )}
            {!isLast && <span>/</span>}
          </span>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
