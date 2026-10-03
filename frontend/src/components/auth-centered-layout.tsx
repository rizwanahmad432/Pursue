'use client';

import React from 'react';
import Link from 'next/link';

export function AuthCenteredLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#060918] px-4 py-16 text-slate-100 font-sans antialiased">
      {/* Background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-start justify-center -z-10"
      >
        <div className="mt-[-100px] h-[500px] w-[500px] rounded-full bg-indigo-600/15 blur-[120px]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-violet-600/10 blur-[100px] -z-10"
      />

      {/* Logo */}
      <Link
        href="/"
        className="relative mb-8 flex items-center gap-2.5 text-xl font-bold tracking-tight text-white group"
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-sm font-black text-white shadow-md shadow-blue-600/30 group-hover:scale-105 transition-transform">
          P
        </span>
        <span>Pursue</span>
      </Link>

      {/* Card */}
      <div className="relative w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#090d22]/90 p-7 sm:p-8 shadow-2xl shadow-black/80 backdrop-blur-xl">
        {children}
      </div>
    </div>
  );
}
