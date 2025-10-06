"use client";

import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { Home } from "lucide-react";

export default function Breadcrumbs() {
  const { base, items, endpoint } = useSelector(
    (state: RootState) => state.breadcrumb
  );

  const crumbs = [
    { name: "Home", href: "/iLearn" },
    ...base,
    ...items,
    ...(endpoint ? [endpoint] : []),
  ];

  if (!crumbs.length) return null;

  return (
    <nav className="flex flex-wrap items-center gap-1 text-sm pt-20 pb-4 px-4 max-sm:pl-[50px]">
      <Home />
      {crumbs.map((crumb, i) => (
        <span key={i} className="flex items-center">
          {crumb.href ? (
            <Link
              href={crumb.href}
              className="hover:text-blue-600 font-medium transition text-blue-700 dark:text-blue-300 undeline"
            >
              {crumb.name}
            </Link>
          ) : (
            <span className="font-semibold text-gray-800 dark:text-gray-100">
              {crumb.name}
            </span>
          )}
          {i < crumbs.length - 1 && (
            <span className="mx-1 text-gray-400">/</span>
          )}
        </span>
      ))}
    </nav>
  );
}
