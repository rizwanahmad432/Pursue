'use client';

import React from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Sparkles,
  Kanban,
} from 'lucide-react';

interface AuthSplitLayoutProps {
  mode: 'register' | 'login';
  children: React.ReactNode;
}

export function AuthSplitLayout({ mode, children }: AuthSplitLayoutProps) {
  const isRegister = mode === 'register';

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row bg-[#060918] text-slate-100 font-sans antialiased selection:bg-indigo-500/30 selection:text-white">
      {/* ─────────────────────────────────────────────────────────────
          LEFT PANEL: Branding, Value Prop & Adapted Hero Mockup
      ───────────────────────────────────────────────────────────── */}
      <div className="relative flex w-full flex-col justify-between overflow-hidden border-b border-white/[0.08] lg:border-b-0 lg:border-r bg-[#070b1d] p-6 sm:p-10 lg:w-1/2 lg:p-12 xl:p-16">
        {/* Ambient Radial Mesh Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-20 w-[600px] h-[500px] bg-gradient-to-br from-indigo-600/30 via-blue-600/15 to-transparent blur-[130px] rounded-full"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 w-[400px] h-[400px] bg-violet-600/15 blur-[120px] rounded-full"
        />

        {/* Subtle Tech Grid Pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#3b82f612_1px,transparent_1px),linear-gradient(to_bottom,#3b82f612_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_40%,#000_60%,transparent_100%)]"
        />

        {/* Top Header: Logo */}
        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-white transition-opacity hover:opacity-90 group"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-sm font-black text-white shadow-md shadow-blue-600/30 group-hover:scale-105 transition-transform">
              P
            </span>
            <span className="text-xl">Pursue</span>
          </Link>
        </div>

        {/* Middle Content: Copy & Interactive Visual Mockup */}
        <div className="relative z-10 my-auto py-8 sm:py-10 space-y-6">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/35 bg-indigo-500/10 text-[11px] sm:text-xs font-semibold text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>
              {isRegister
                ? 'Academic Operating System'
                : 'Scholarly Outreach Pipeline'}
            </span>
          </div>

          {/* Headline & Description */}
          <div className="space-y-2.5 max-w-lg">
            <h1 className="text-2xl sm:text-3xl xl:text-4xl font-black tracking-tight text-white leading-[1.18]">
              {isRegister ? (
                <>
                  Build your scholarly dossier.{' '}
                  <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-violet-400 bg-clip-text text-transparent">
                    Reach the labs that matter.
                  </span>
                </>
              ) : (
                <>
                  Welcome back.{' '}
                  <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-violet-400 bg-clip-text text-transparent">
                    Your outreach pipeline is waiting.
                  </span>
                </>
              )}
            </h1>

            <p className="text-xs sm:text-sm text-slate-300/80 leading-relaxed font-normal">
              {isRegister
                ? 'Join thousands of university students converting coursework into publication-ready LaTeX CVs, finding open laboratories, and dispatching citation-grounded professor outreach.'
                : 'Resume your active lab inquiries, track real-time professor thread responses via Gmail sync, and organize upcoming academic interview discussions.'}
            </p>
          </div>

          {/* ─────────────────────────────────────────────────────────
              VISUAL ELEMENT (Adapted Hero Mockup on Desktop)
          ───────────────────────────────────────────────────────── */}
          <div className="hidden lg:block pt-2">
            {isRegister ? (
              /* Register Visual: Scaled-Down Academic Dossier Editor Mockup */
              <div className="rounded-2xl border border-indigo-500/30 bg-[#0a0f24]/90 p-4 shadow-2xl shadow-indigo-950/70 backdrop-blur-xl space-y-3 font-mono text-[10px] text-slate-300">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                    <span className="text-[11px] text-slate-400 font-semibold ml-1.5">
                      academic_dossier.tex
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    GPA 3.9 • LATEX READY
                  </span>
                </div>

                <div className="space-y-1.5 leading-relaxed text-slate-400">
                  <p>
                    <span className="text-purple-400">\candidate</span>
                    {'{'}Alex Zhang{'}'}{' '}
                    <span className="text-slate-600">% Final-Year CS &apos;25</span>
                  </p>
                  <p>
                    <span className="text-purple-400">\research_focus</span>
                    {'{'}Vision-Language Models &amp; Attention{'}'}
                  </p>
                  <p>
                    <span className="text-purple-400">\publication</span>
                    {'{'}NeurIPS &apos;24 (Co-Author){'}'}
                  </p>
                  <p>
                    <span className="text-purple-400">\target_program</span>
                    {'{'}Direct-to-PhD / MS Thesis{'}'}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between text-[10px] text-slate-400">
                  <span className="text-indigo-300">pursue.app/p/alex-zhang</span>
                  <span className="text-emerald-400 font-sans font-semibold text-[9px]">
                    Verified Public Link
                  </span>
                </div>
              </div>
            ) : (
              /* Login Visual: Scaled-Down Pipeline & Email Status Tracker */
              <div className="rounded-2xl border border-indigo-500/30 bg-[#0a0f24]/90 p-4 shadow-2xl shadow-indigo-950/70 backdrop-blur-xl space-y-3 font-sans text-xs">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                  <div className="flex items-center gap-2">
                    <Kanban className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-bold text-white">Active Lab Inquiries</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                    Gmail Sync Active
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="text-[11px] font-bold text-white">
                        Prof. Elena Rostova — Stanford SAIL
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Subject: Prospective Graduate Inquiry — Attention Scaling
                      </div>
                    </div>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Reply Received
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04] flex items-center justify-between opacity-80">
                    <div className="space-y-0.5">
                      <div className="text-[11px] font-bold text-slate-300">
                        Prof. Marcus Vance — MIT CSAIL
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Subject: Linear Attention Research Alignment
                      </div>
                    </div>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      Sent • Follow-up In 2d
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Social Proof & Trust Badges */}
        <div className="relative z-10 pt-4 border-t border-white/[0.08] space-y-2 text-[11px] text-slate-400">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 font-medium">
            <span className="flex items-center gap-1.5 text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span>Powered by OpenAlex (250M+ Works)</span>
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Free for individual students</span>
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>FERPA-compliant security</span>
            </span>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          RIGHT PANEL: Centered Form Container
      ───────────────────────────────────────────────────────────── */}
      <div className="flex w-full flex-col items-center justify-center p-6 sm:p-10 lg:w-1/2 lg:p-12 xl:p-16 bg-[#060918]">
        <div className="w-full max-w-[420px] rounded-2xl border border-white/[0.08] bg-[#090d22]/90 p-6 sm:p-8 shadow-2xl shadow-black/80 backdrop-blur-xl">
          {children}
        </div>
      </div>
    </div>
  );
}
