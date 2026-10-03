"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { isAuthenticated, clearAuth, accessToken } = useAuthStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const isAuth =
    mounted &&
    Boolean(
      isAuthenticated &&
        accessToken &&
        typeof accessToken === "string" &&
        accessToken.trim().length > 0 &&
        accessToken !== "undefined" &&
        accessToken !== "null"
    );

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/[0.08] bg-[#060918]/85 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white transition-opacity hover:opacity-90"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-sm font-black text-white shadow-md shadow-blue-600/30">
            P
          </span>
          <span>Pursue</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-3 sm:flex">
          <Link
            href="/professor-directory"
            className="rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            Faculty Directory
          </Link>
          {isAuth ? (
            <>
              <Link
                href="/outreach-tracker"
                className="rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                Outreach Tracker
              </Link>
              <Link
                href="/dashboard"
                className="rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={clearAuth}
                className="rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Start Building Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="sm:hidden p-1.5 text-slate-300 hover:text-white focus:outline-hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile dropdown */}
      <div
        className={cn(
          "sm:hidden overflow-hidden transition-all duration-300 border-t border-white/[0.08] bg-[#060918]",
          open ? "max-h-72 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="flex flex-col gap-1.5 px-4 pb-4 pt-3">
          <Link
            href="/professor-directory"
            className="py-2 text-sm font-medium text-slate-300 hover:text-white"
            onClick={() => setOpen(false)}
          >
            Faculty Directory
          </Link>
          {isAuth ? (
            <>
              <Link
                href="/outreach-tracker"
                className="py-2 text-sm font-medium text-slate-300 hover:text-white"
                onClick={() => setOpen(false)}
              >
                Outreach Tracker
              </Link>
              <Link
                href="/dashboard"
                className="py-2 text-sm font-medium text-slate-300 hover:text-white"
                onClick={() => setOpen(false)}
              >
                Dashboard
              </Link>
              <button
                type="button"
                className="py-2 text-left text-sm font-medium text-slate-400 hover:text-white"
                onClick={() => {
                  clearAuth();
                  setOpen(false);
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="py-2 text-sm font-medium text-slate-300 hover:text-white"
                onClick={() => setOpen(false)}
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="mt-1 inline-flex items-center justify-center py-2.5 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-md shadow-blue-600/30 hover:bg-blue-500"
                onClick={() => setOpen(false)}
              >
                Start Building Free
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
