"use client";

import { Navigation } from "@/components/Navigation";
import { type ReactNode } from "react";
import Link from "next/link";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex h-full min-h-screen">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white sm:flex sm:flex-col">
        <div className="flex h-14 items-center gap-2 border-b border-gray-200 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
            IS
          </div>
          <span className="text-sm font-semibold text-gray-900">
            Income Statement
          </span>
        </div>
        <Navigation />
        <div className="mt-auto border-t border-gray-200 p-4">
          <p className="text-xs text-gray-400">
            &copy; 2008-2024 Vertex42 LLC &mdash;
            <br />
            Income Statement Template
          </p>
          <p className="mt-1 text-[10px] text-gray-300">
            Licensed for private use. Do not redistribute.
          </p>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col">
        {/* Mobile header */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-gray-200 bg-white/95 backdrop-blur sm:hidden px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-[10px] font-bold text-white">
              IS
            </div>
            <span className="text-sm font-semibold text-gray-900">
              Income Statement
            </span>
          </Link>
        </header>
        <main className="flex-1 bg-gray-50 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}