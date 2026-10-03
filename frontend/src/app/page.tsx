'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Copy,
  Check,
  Send,
  FileText,
  Telescope,
  Kanban,
  Brain,
  ChevronRight,
  FileCode2,
  Search,
} from 'lucide-react';
import { MarketingNavbar } from '@/components/marketing-navbar';

const ROTATING_PHRASES = [
  'Funded Lab Placements',
  'Publication-Ready CVs',
  'Direct-to-PhD Openings',
  'Citation-Backed Outreach',
  'Prestigious Fellowships',
];

export default function HomePage() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [currentText, setCurrentText] = useState('Funded Lab Placements');
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [activeTheme, setActiveTheme] = useState('classic');

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const currentPhrase = ROTATING_PHRASES[phraseIndex];

    if (!isDeleting && currentText === currentPhrase) {
      timeout = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && currentText === '') {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % ROTATING_PHRASES.length);
    } else {
      const speed = isDeleting ? 30 : 65;
      timeout = setTimeout(() => {
        const nextText = isDeleting
          ? currentPhrase.substring(0, currentText.length - 1)
          : currentPhrase.substring(0, currentText.length + 1);
        setCurrentText(nextText);
      }, speed);
    }

    return () => clearTimeout(timeout);
  }, [currentText, isDeleting, phraseIndex]);

  const handleCopyDraft = () => {
    const emailText = `Subject: Prospective Graduate Research Inquiry - Scaling Attention in Vision-Language Models\n\nDear Professor Rostova,\n\nI recently studied your recent paper on "Sparse Cross-Attention in Vision-Language Models" presented at NeurIPS. In particular, your insight regarding linear attention memory trade-offs directly matches my ongoing research work at UC San Diego.\n\nAs a final-year CS/Math student with a 3.9 GPA, I would welcome the opportunity to discuss prospective PhD openings in your group. I have attached my academic CV and verified portfolio (pursue.app/p/alex-zhang).\n\nBest regards,\nAlex Zhang`;
    navigator.clipboard.writeText(emailText);
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 2000);
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText('https://pursue.app/p/alex-zhang');
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#060918] text-slate-100 selection:bg-indigo-500/30 selection:text-white font-sans antialiased">
      {/* ─────────────────────────────────────────────────────────────
          GLOBAL MARKETING NAVIGATION (Always shows public links)
      ───────────────────────────────────────────────────────────── */}
      <MarketingNavbar />

      {/* ─────────────────────────────────────────────────────────────
          1. HERO SECTION (Rich Aurora Mesh, Dynamic Typography)
      ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden">
        {/* Top Horizon Light Beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[1px] bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent"
        />

        {/* Ambient Radiant Aurora Mesh Glows (Rich Multi-Orb Depth) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-[950px] h-[550px] bg-gradient-to-b from-indigo-600/35 via-blue-600/20 to-transparent blur-[140px] rounded-full -z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 left-4 sm:left-16 w-[450px] h-[450px] bg-sky-500/15 blur-[120px] rounded-full -z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-12 right-4 sm:right-16 w-[500px] h-[500px] bg-violet-600/20 blur-[130px] rounded-full -z-10"
        />

        {/* High-Definition Geometric Tech Grid Pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#3b82f618_1px,transparent_1px),linear-gradient(to_bottom,#3b82f618_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_15%,#000_70%,transparent_100%)] -z-10"
        />

        {/* Subtle Constellation Star Dust Elements */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-30">
          <div className="absolute top-20 left-1/4 w-1 h-1 bg-white rounded-full animate-ping" />
          <div className="absolute top-36 right-1/3 w-1.5 h-1.5 bg-indigo-300 rounded-full blur-[0.5px]" />
          <div className="absolute top-48 left-1/6 w-1 h-1 bg-sky-300 rounded-full" />
          <div className="absolute top-28 right-1/6 w-1 h-1 bg-violet-300 rounded-full" />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4 sm:space-y-5">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-indigo-500/40 bg-gradient-to-r from-indigo-950/80 via-slate-900/90 to-indigo-950/80 backdrop-blur-md text-[11px] sm:text-xs font-semibold text-indigo-300 shadow-[0_0_20px_rgba(99,102,241,0.25)] animate-in fade-in slide-in-from-top-3 duration-500">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
            </span>
            <span>Research Lab &amp; Fellowship Applications</span>
            <span className="text-indigo-400/50">•</span>
            <span className="text-white/80">Active for 2026 Cohorts</span>
          </div>

          {/* Main Headline with Dynamic Typing Typography */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white max-w-4xl mx-auto leading-[1.12] text-balance">
            The Intelligent Way to Land{' '}
            <br className="hidden sm:inline" />
            <span className="relative inline-flex items-center mt-1">
              <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-violet-400 bg-clip-text text-transparent drop-shadow-[0_5px_15px_rgba(99,102,241,0.3)]">
                {currentText}
              </span>
              <span className="inline-block w-1 sm:w-1.5 h-7 sm:h-11 ml-2 bg-indigo-400 animate-pulse rounded-full shadow-[0_0_15px_rgba(99,102,241,0.9)]" />
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-xs sm:text-sm md:text-base text-slate-300/85 max-w-xl mx-auto leading-relaxed text-balance font-normal">
            The all-in-one scholarly platform to build publication-grade CVs, discover matching open research labs, and send citation-grounded outreach professors actually reply to.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm shadow-[0_0_25px_rgba(37,99,235,0.45)] hover:shadow-[0_0_35px_rgba(37,99,235,0.6)] transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Start Building Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Verified Third-Party Indexing Bar (Honest, verifiable fact) */}
          <div className="pt-2 space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-semibold text-slate-300 backdrop-blur-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
              <span>Powered by OpenAlex — 250M+ scholarly works indexed</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-[11px] sm:text-xs font-semibold tracking-wider text-slate-400/80">
              <span className="hover:text-white transition-colors">MIT CSAIL</span>
              <span className="text-slate-600">•</span>
              <span className="hover:text-white transition-colors">STANFORD</span>
              <span className="text-slate-600">•</span>
              <span className="hover:text-white transition-colors">HARVARD</span>
              <span className="text-slate-600">•</span>
              <span className="hover:text-white transition-colors">UC BERKELEY</span>
              <span className="text-slate-600">•</span>
              <span className="hover:text-white transition-colors">OXFORD</span>
              <span className="text-slate-600">•</span>
              <span className="hover:text-white transition-colors">CMU</span>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────
              HERO DUAL-PANE PRODUCT MOCKUP (Scaled for Single Viewport)
          ───────────────────────────────────────────────────────── */}
          <div className="pt-3 max-w-4xl mx-auto">
            <div className="rounded-2xl border border-indigo-500/35 bg-[#0b1021]/95 shadow-[0_25px_80px_-15px_rgba(79,70,229,0.35)] ring-1 ring-white/10 overflow-hidden text-left backdrop-blur-xl">
              {/* Window Title Bar */}
              <div className="px-4 py-2.5 bg-[#080d1c] border-b border-white/[0.08] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span className="text-[10px] sm:text-[11px] font-mono text-slate-400 ml-2">
                    pursue-academic-dossier — Alex Zhang (UCSD &apos;25)
                  </span>
                </div>

                <div className="hidden sm:flex items-center gap-3 text-[10px] font-mono">
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    LATEX COMPILED
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="inline-flex items-center gap-1 text-indigo-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                    GMAIL SYNC ACTIVE
                  </span>
                </div>
              </div>

              {/* Dual-Pane Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
                {/* Left Pane: Code / Profile Schema (5 Cols) */}
                <div className="md:col-span-5 p-4 sm:p-5 bg-[#080d1e]/80 font-mono text-[10px] sm:text-[11px] text-slate-300 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                      <FileCode2 className="w-3.5 h-3.5 text-indigo-400" />
                      <span>academic_dossier.tex</span>
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      GPA 3.9
                    </span>
                  </div>

                  <div className="space-y-1 leading-snug select-text">
                    <p className="text-slate-400">
                      <span className="text-slate-500 mr-2">01</span>
                      <span className="text-purple-400">\candidate</span>
                      {'{'}Alex Zhang{'}'}
                    </p>
                    <p className="text-slate-400">
                      <span className="text-slate-500 mr-2">02</span>
                      <span className="text-purple-400">\institution</span>
                      {'{'}UC San Diego (CS &apos;25){'}'}
                    </p>
                    <p className="text-slate-400">
                      <span className="text-slate-500 mr-2">03</span>
                      <span className="text-purple-400">\degree</span>
                      {'{'}Direct-to-PhD / MS Thesis{'}'}
                    </p>
                    <p className="text-slate-400">
                      <span className="text-slate-500 mr-2">04</span>
                      <span className="text-purple-400">\research</span>
                      {'{'}Vision-Language Models{'}'}
                    </p>
                    <p className="text-slate-400">
                      <span className="text-slate-500 mr-2">05</span>
                      <span className="text-purple-400">\publication</span>
                      {'{'}NeurIPS &apos;24 (Co-Author){'}'}
                    </p>
                    <p className="text-slate-400">
                      <span className="text-slate-500 mr-2">06</span>
                      <span className="text-purple-400">\template</span>
                      {'{'}IEEE Scholarly{'}'}
                    </p>
                  </div>

                  {/* Public Link Box */}
                  <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between gap-2 bg-white/[0.02] p-2 rounded-lg border border-white/[0.05]">
                    <span className="text-[10px] text-slate-400 truncate">
                      pursue.app/p/alex-zhang
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                      title="Copy Public Link"
                    >
                      {copiedUrl ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Right Pane: AI Personalized Outreach Email (7 Cols) */}
                <div className="md:col-span-7 p-4 sm:p-5 bg-slate-950 font-sans space-y-3">
                  {/* Recipient Header */}
                  <div className="flex items-start justify-between gap-2 border-b border-white/[0.08] pb-2.5">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white">
                          To: Prof. Elena Rostova
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          &lt;e.rostova@stanford.edu&gt;
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400">
                        Stanford AI Laboratory (SAIL)
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      <span>Verified Email</span>
                    </span>
                  </div>

                  {/* Subject Line */}
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-bold text-indigo-300">
                      Prospective Graduate Inquiry — Scaling Attention in Vision-Language Models
                    </p>
                  </div>

                  {/* Email Body */}
                  <div className="space-y-2 text-[11px] text-slate-300 leading-relaxed bg-white/[0.02] p-3 rounded-xl border border-white/[0.06] select-text">
                    <p>Dear Professor Rostova,</p>
                    <p>
                      I studied your NeurIPS paper on{' '}
                      <span className="text-indigo-300 font-semibold">
                        &ldquo;Sparse Cross-Attention in Vision-Language Models&rdquo;
                      </span>
                      . Your insight on linear attention trade-offs directly aligns with my research at UCSD.
                    </p>
                    <p>
                      As a CS/Math senior (3.9 GPA), I would welcome the opportunity to discuss prospective PhD openings in your lab. I have attached my academic CV and portfolio (pursue.app/p/alex-zhang).
                    </p>
                  </div>

                  {/* Bottom Action Bar */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/10 hover:border-white/20 bg-white/5 text-[11px] font-medium text-slate-300 hover:text-white transition-colors"
                    >
                      {copiedDraft ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy Draft</span>
                        </>
                      )}
                    </button>

                    <Link
                      href="/register"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold shadow-sm transition-all"
                    >
                      <Send className="w-3 h-3" />
                      <span>Send via Gmail</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. HOW IT WORKS SECTION (Clean Light Canvas with Bespoke SVGs)
      ───────────────────────────────────────────────────────────── */}
      <section id="how-it-works" className="bg-[#f8fafc] text-slate-900 py-20 sm:py-24 border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
          {/* Section Header */}
          <div className="text-center space-y-2.5 max-w-2xl mx-auto">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-600">
              Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-slate-900">
              From coursework to lab outreach in three steps
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Academic cold emails fail when messages feel templated or CVs lack scholarly structure.
              Pursue transforms scholarly outreach into a systematic engineering workflow.
            </p>
          </div>

          {/* 3 Step Cards with Custom Duotone SVG Visuals */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {/* Step 1 */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs flex flex-col justify-between space-y-5 hover:shadow-md transition-shadow">
              <div className="space-y-4">
                {/* Custom Duotone SVG Visual 1: CV Morphing into Hosted Portfolio */}
                <div className="w-full h-32 rounded-2xl bg-gradient-to-br from-indigo-50/80 to-blue-50/50 border border-indigo-100/80 flex items-center justify-center p-3 relative overflow-hidden">
                  <svg className="w-full h-full max-w-[220px]" viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Left: LaTeX Document */}
                    <rect x="20" y="10" width="50" height="70" rx="6" fill="#ffffff" stroke="#4f46e5" strokeWidth="1.5" />
                    <line x1="28" y1="22" x2="48" y2="22" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="28" y1="30" x2="60" y2="30" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="28" y1="37" x2="56" y2="37" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="28" y1="44" x2="52" y2="44" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
                    <rect x="28" y="52" width="22" height="6" rx="3" fill="#e0e7ff" />
                    <rect x="28" y="62" width="32" height="8" rx="2" fill="#4f46e5" />
                    <text x="32" y="68" fill="#ffffff" fontSize="5" fontWeight="bold" fontFamily="monospace">PDF CV</text>

                    {/* Dynamic Morph Flow Path */}
                    <path d="M78 45 C95 45, 105 45, 122 45" stroke="#4f46e5" strokeWidth="1.5" strokeDasharray="3 3" />
                    <polygon points="120,41 127,45 120,49" fill="#4f46e5" />

                    {/* Right: Hosted Portfolio */}
                    <rect x="130" y="15" width="54" height="60" rx="7" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                    <circle cx="140" cy="23" r="2" fill="#ef4444" />
                    <circle cx="146" cy="23" r="2" fill="#f59e0b" />
                    <circle cx="152" cy="23" r="2" fill="#10b981" />
                    <rect x="138" y="32" width="38" height="14" rx="3" fill="#1e293b" />
                    <circle cx="145" cy="39" r="4" fill="#6366f1" />
                    <rect x="152" y="36" width="20" height="3" rx="1.5" fill="#e2e8f0" />
                    <rect x="152" y="41" width="14" height="2" rx="1" fill="#94a3b8" />
                    <rect x="138" y="52" width="38" height="15" rx="3" fill="#4338ca" />
                    <text x="142" y="62" fill="#ffffff" fontSize="5" fontWeight="bold">pursue.app/p/</text>
                  </svg>
                </div>

                <div className="flex items-center justify-between">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 font-black text-xs flex items-center justify-center">
                    01
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Dossier Setup
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  Build Your Scholarly Dossier
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Convert coursework, research experience, and technical projects into a
                  publication-ready PDF CV and hosted scholarly portfolio.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-medium text-indigo-600">
                <span>LaTeX Compiled</span>
                <span>Custom Web Link</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs flex flex-col justify-between space-y-5 hover:shadow-md transition-shadow">
              <div className="space-y-4">
                {/* Custom Duotone SVG Visual 2: University Dome + Radar Research Search */}
                <div className="w-full h-32 rounded-2xl bg-gradient-to-br from-blue-50/80 to-indigo-50/50 border border-blue-100/80 flex items-center justify-center p-3 relative overflow-hidden">
                  <svg className="w-full h-full max-w-[220px]" viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* University Dome Silhouette */}
                    <path d="M30 65 L30 50 L45 42 L60 50 L60 65 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
                    <path d="M37 42 C37 32, 53 32, 53 42 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
                    <line x1="45" y1="28" x2="45" y2="34" stroke="#64748b" strokeWidth="1.5" />
                    <circle cx="45" cy="27" r="1.5" fill="#64748b" />
                    <rect x="35" y="65" width="20" height="3" fill="#94a3b8" />

                    {/* Radar Pulse Circles */}
                    <circle cx="105" cy="45" r="34" stroke="#3b82f6" strokeWidth="0.75" strokeDasharray="3 3" opacity="0.4" />
                    <circle cx="105" cy="45" r="22" stroke="#3b82f6" strokeWidth="1" opacity="0.6" />
                    <circle cx="105" cy="45" r="10" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.5" />

                    {/* Telescope / Magnifier Focus */}
                    <line x1="112" y1="52" x2="124" y2="64" stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="105" cy="45" r="4" fill="#2563eb" />

                    {/* Floating Discovered Topic Nodes */}
                    <rect x="135" y="16" width="46" height="15" rx="7.5" fill="#ffffff" stroke="#3b82f6" strokeWidth="1" />
                    <circle cx="143" cy="23.5" r="2.5" fill="#3b82f6" />
                    <text x="149" y="27" fill="#1e293b" fontSize="5" fontWeight="bold">Vision LLMs</text>

                    <rect x="130" y="38" width="52" height="15" rx="7.5" fill="#ffffff" stroke="#2563eb" strokeWidth="1" />
                    <circle cx="138" cy="45.5" r="2.5" fill="#10b981" />
                    <text x="144" y="49" fill="#1e293b" fontSize="5" fontWeight="bold">Prof. Rostova</text>

                    <rect x="125" y="60" width="55" height="15" rx="7.5" fill="#eff6ff" stroke="#93c5fd" strokeWidth="1" />
                    <circle cx="133" cy="67.5" r="2.5" fill="#6366f1" />
                    <text x="139" y="71" fill="#1e293b" fontSize="5" fontWeight="bold">NeurIPS &apos;24</text>
                  </svg>
                </div>

                <div className="flex items-center justify-between">
                  <span className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 font-black text-xs flex items-center justify-center">
                    02
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Discovery
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  Find Advisory Matches &amp; Labs
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Filter faculty by research domains, recent publications, and laboratory
                  focus areas powered by open academic citation indexes.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-medium text-blue-600">
                <span>OpenAlex 250M+ Works</span>
                <span>Verified Faculty PIs</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs flex flex-col justify-between space-y-5 hover:shadow-md transition-shadow">
              <div className="space-y-4">
                {/* Custom Duotone SVG Visual 3: Direct Gmail Outreach & Response */}
                <div className="w-full h-32 rounded-2xl bg-gradient-to-br from-indigo-50/80 to-purple-50/50 border border-indigo-100/80 flex items-center justify-center p-3 relative overflow-hidden">
                  <svg className="w-full h-full max-w-[220px]" viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Outreach Letter Envelope */}
                    <rect x="25" y="24" width="56" height="42" rx="5" fill="#ffffff" stroke="#4f46e5" strokeWidth="1.5" />
                    <path d="M25 28 L53 48 L81 28" stroke="#4f46e5" strokeWidth="1.5" fill="none" />
                    <circle cx="53" cy="48" r="4" fill="#4f46e5" />
                    <path d="M51 48 L53 50 L56 46" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />

                    {/* Beam / Dispatch Line */}
                    <path d="M85 45 C100 45, 108 45, 122 45" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="3 3" />
                    <polygon points="120,41 127,45 120,49" fill="#2563eb" />

                    {/* Recipient Professor Inbox Container */}
                    <rect x="130" y="16" width="56" height="58" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                    <rect x="130" y="16" width="56" height="16" rx="6" fill="#1e293b" />
                    <rect x="135" y="22" width="22" height="4" rx="2" fill="#ffffff" />
                    <circle cx="178" cy="24" r="3" fill="#10b981" />

                    {/* Inbox Message Row */}
                    <rect x="135" y="38" width="46" height="12" rx="3" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="1" />
                    <circle cx="141" cy="44" r="3" fill="#2563eb" />
                    <rect x="147" y="42" width="28" height="4" rx="1" fill="#1e293b" />

                    {/* Verified Status Tag */}
                    <rect x="135" y="54" width="46" height="14" rx="3" fill="#ecfdf5" stroke="#a7f3d0" strokeWidth="1" />
                    <text x="140" y="63" fill="#047857" fontSize="5" fontWeight="bold">Verified Delivered</text>
                  </svg>
                </div>

                <div className="flex items-center justify-between">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 font-black text-xs flex items-center justify-center">
                    03
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Outreach
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  Send Citation-Backed Outreach
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Generate tailored emails connecting your background to recent publications,
                  and send directly through your connected Gmail account.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-medium text-indigo-600">
                <span>1-Click Gmail Send</span>
                <span>Automated Thread Tracking</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. THE SCHOLARLY SUITE (Features Grid with Distinct Mini UIs)
      ───────────────────────────────────────────────────────────── */}
      <section id="features" className="bg-white text-slate-900 py-20 sm:py-24 border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
          {/* Section Header */}
          <div className="text-center space-y-2.5 max-w-2xl mx-auto">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-600">
              The Scholarly Suite
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-slate-900">
              Engineered for the intellectual rigors of academia
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              General CRM tools lack academic nuance. Pursue is tuned specifically for scholarly
              profiles, lab discovery, and professor communication.
            </p>
          </div>

          {/* 2x2 Grid with Distinct Mock UI Elements per Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {/* Feature 1: LaTeX CV & Web Portfolio Studio */}
            <div id="features-cv" className="rounded-3xl border border-slate-200/90 p-6 sm:p-7 bg-slate-50/50 shadow-xs flex flex-col justify-between space-y-5 hover:border-slate-300 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Profile &amp; Documents
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  LaTeX CV &amp; Web Portfolio Studio
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  All-in-one scholarly profile. Render publication-ready PDF CVs and personal
                  scholarly websites with clean, faculty-approved formats.
                </p>

                {/* DISTINCT MINI MOCK UI 1: Interactive Template Swatches & Mini Document Preview */}
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-indigo-500" />
                      <span className="text-[11px] font-bold text-slate-800">LaTeX Engine</span>
                    </div>
                    <span className="text-[9px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                      Auto-Compiled PDF
                    </span>
                  </div>

                  {/* Template Swatch Buttons */}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveTheme('classic')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                        activeTheme === 'classic'
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      Classic Academic
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTheme('modern')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                        activeTheme === 'modern'
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      Modern Clean
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTheme('minimal')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                        activeTheme === 'minimal'
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      Minimal Tech
                    </button>
                  </div>

                  {/* Mini Document Wireframe Representation */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 font-mono text-[9px] text-slate-500 space-y-1">
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>Alex Zhang — B.S. CS &apos;25</span>
                      <span>IEEE Schema</span>
                    </div>
                    <div className="h-1 bg-slate-200 rounded w-4/5" />
                    <div className="h-1 bg-slate-200 rounded w-3/5" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 text-xs">
                <span className="text-slate-500">Multiple faculty-reviewed layouts</span>
                <Link
                  href="/cv-studio"
                  className="font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                >
                  <span>Explore Templates</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Feature 2: Global Faculty & Lab Intelligence */}
            <div id="features-faculty" className="rounded-3xl border border-slate-200/90 p-6 sm:p-7 bg-slate-50/50 shadow-xs flex flex-col justify-between space-y-5 hover:border-slate-300 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center">
                    <Telescope className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Scholarly Intelligence
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  Global Faculty &amp; Lab Intelligence
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Search across verified professors and laboratories with real-time paper citations,
                  h-indices, and active research domains indexed from open scholarly data.
                </p>

                {/* DISTINCT MINI MOCK UI 2: Faculty Search Snippet with Live Verification Card */}
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 space-y-2.5 shadow-2xs">
                  {/* Search query representation */}
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                    <Search className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-medium text-slate-800">q: &ldquo;Elena Rostova&rdquo;</span>
                    <span className="text-slate-400">|</span>
                    <span className="text-slate-500">Stanford SAIL</span>
                  </div>

                  {/* Result Item Card */}
                  <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/60 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center">
                          ER
                        </div>
                        <div>
                          <div className="text-[11px] font-bold text-slate-900">Prof. Elena Rostova</div>
                          <div className="text-[9px] text-slate-500">Computer Science • Stanford</div>
                        </div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100">
                        H-Index: 42
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="text-[9px] font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                        NeurIPS &apos;24
                      </span>
                      <span className="text-[9px] font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                        CVPR &apos;23
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 text-xs">
                <span className="text-slate-500">250M+ OpenAlex Works</span>
                <Link
                  href="/professor-directory"
                  className="font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                >
                  <span>Search Directory</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Feature 3: Outreach CRM & Pipeline Tracker */}
            <div id="features-crm" className="rounded-3xl border border-slate-200/90 p-6 sm:p-7 bg-slate-50/50 shadow-xs flex flex-col justify-between space-y-5 hover:border-slate-300 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
                    <Kanban className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Application Tracking
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  Outreach CRM &amp; Pipeline Tracker
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Track cold outreach from initial draft to follow-ups to interview scheduling.
                  Integrated Gmail synchronization keeps every thread organized.
                </p>

                {/* DISTINCT MINI MOCK UI 3: Mini 3-Column Kanban Board */}
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 space-y-2 shadow-2xs">
                  <div className="grid grid-cols-3 gap-2 text-left">
                    {/* Col 1 */}
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-700">
                        <span>Drafted</span>
                        <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-600 text-[9px] flex items-center justify-center">1</span>
                      </div>
                      <div className="p-1.5 rounded-lg bg-white border border-slate-200 text-[9px] text-slate-700 font-medium truncate shadow-2xs">
                        Prof. Rostova
                      </div>
                    </div>

                    {/* Col 2 */}
                    <div className="p-2 rounded-xl bg-indigo-50/60 border border-indigo-100 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-bold text-indigo-700">
                        <span>Sent</span>
                        <span className="w-4 h-4 rounded-full bg-indigo-200 text-indigo-700 text-[9px] flex items-center justify-center">2</span>
                      </div>
                      <div className="p-1.5 rounded-lg bg-white border border-indigo-200 text-[9px] text-indigo-900 font-medium truncate shadow-2xs">
                        Prof. Vance
                      </div>
                    </div>

                    {/* Col 3 */}
                    <div className="p-2 rounded-xl bg-emerald-50/60 border border-emerald-100 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-bold text-emerald-700">
                        <span>Interview</span>
                        <span className="w-4 h-4 rounded-full bg-emerald-200 text-emerald-700 text-[9px] flex items-center justify-center">1</span>
                      </div>
                      <div className="p-1.5 rounded-lg bg-white border border-emerald-200 text-[9px] text-emerald-900 font-medium truncate shadow-2xs">
                        Prof. Thorne
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 text-xs">
                <span className="text-slate-500">Automated thread sync via Gmail API</span>
                <Link
                  href="/outreach-tracker"
                  className="font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                >
                  <span>Open Tracker</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Feature 4: Paper Synthesis AI Engine */}
            <div id="features-synthesis" className="rounded-3xl border border-slate-200/90 p-6 sm:p-7 bg-slate-50/50 shadow-xs flex flex-col justify-between space-y-5 hover:border-slate-300 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center">
                    <Brain className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    AI Context Engine
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  Paper Synthesis AI Engine
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Extract deep context from a professor&apos;s latest publication arXiv preprints,
                  synthesizing your background to their exact methodology.
                </p>

                {/* DISTINCT MINI MOCK UI 4: Dual-Node Synthesis Diagram */}
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 space-y-2.5 shadow-2xs">
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span>Paper DOI Extraction</span>
                    <span className="text-indigo-600 font-bold">Semantic Match: 96%</span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-1">
                    <div className="text-[10px] font-bold text-slate-800">
                      arXiv:2409.1284 — Sparse Cross-Attention
                    </div>
                    <p className="text-[10px] text-slate-600 italic leading-snug">
                      &ldquo;Applicant&apos;s PyTorch linear attention work matches Section 3.2 memory optimization findings.&rdquo;
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 text-xs">
                <span className="text-slate-500">Grounded in paper abstracts &amp; DOIs</span>
                <Link
                  href="/register"
                  className="font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                >
                  <span>Try Outreach Engine</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. PRICING SECTION (Clean 3-Tier Layout)
      ───────────────────────────────────────────────────────────── */}
      <section id="pricing" className="bg-[#f8fafc] text-slate-900 py-20 sm:py-24 border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
          {/* Section Header */}
          <div className="text-center space-y-2.5 max-w-2xl mx-auto">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-600">
              Pricing Plans
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-slate-900">
              Transparent plans for every researcher
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Start building free today. Upgrade when you are ready to scale personalized outreach
              and track professor responses.
            </p>
          </div>

          {/* Pricing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-stretch">
            {/* Tier 1: Free */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs flex flex-col justify-between space-y-6 hover:shadow-md transition-shadow">
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">Free</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Essential tools to assemble your academic dossier and browse faculty.
                  </p>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-3xl sm:text-4xl font-black text-slate-900">$0</span>
                  <span className="text-xs font-semibold text-slate-500">/ forever</span>
                </div>

                {/* Feature Checklist */}
                <div className="space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-600">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Scholarly Profile Builder</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Standard CV generation (core templates)</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Hosted public web portfolio link</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>OpenAlex faculty directory search</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Manual outreach notes and tracking</span>
                  </div>
                </div>
              </div>

              <div>
                <Link
                  href="/register"
                  className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold transition-all"
                >
                  Start Building Free
                </Link>
              </div>
            </div>

            {/* Tier 2: Pro Researcher (Highlighted / Most Popular) */}
            <div className="bg-white rounded-3xl border-2 border-indigo-600 p-6 sm:p-7 shadow-xl shadow-indigo-500/10 flex flex-col justify-between space-y-6 relative">
              {/* Most Popular Badge */}
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-md shadow-indigo-500/30">
                  <Sparkles className="w-3 h-3" />
                  <span>Most Popular</span>
                </span>
              </div>

              <div className="space-y-5">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">Pro Researcher</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    AI paper synthesis, automated Gmail sending, and real-time response tracking.
                  </p>
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl sm:text-4xl font-black text-slate-900">$9</span>
                    <span className="text-xs font-semibold text-slate-500">/ month</span>
                  </div>
                  <p className="text-[11px] text-slate-400">or $49 per academic semester</p>
                </div>

                {/* Feature Checklist */}
                <div className="space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-600">
                  <div className="flex items-start gap-2.5 font-medium text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Everything in Free, plus:</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Unlimited LaTeX CV themes &amp; PDF exports</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>AI Paper Synthesis &amp; citation matching</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>1-click Gmail sending with thread tracking</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Outreach Kanban CRM &amp; follow-up scheduler</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Priority faculty email verification</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Link
                  href="/register"
                  className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all hover:scale-[1.01]"
                >
                  Start Pro Free Trial
                </Link>
                <p className="text-center text-[10px] text-indigo-600 font-semibold">
                  Billing not yet live — free during early access
                </p>
              </div>
            </div>

            {/* Tier 3: Lab & Institutional */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs flex flex-col justify-between space-y-6 hover:shadow-md transition-shadow">
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">Lab &amp; Department</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    For research groups, PIs, and university academic advisors.
                  </p>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-2xl sm:text-3xl font-black text-slate-900">Custom</span>
                  <span className="text-xs font-semibold text-slate-500">/ institution</span>
                </div>

                {/* Feature Checklist */}
                <div className="space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-600">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Multi-student dossier reviews</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Lab applicant intake &amp; triage portal</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Custom institutional CV templates</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Cohort-wide outreach pipeline metrics</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>Dedicated onboarding &amp; advisor support</span>
                  </div>
                </div>
              </div>

              <div>
                <a
                  href="mailto:support@pursue.app?subject=Institutional%20Inquiry"
                  className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold transition-all"
                >
                  Contact Department Sales
                </a>
              </div>
            </div>
          </div>

          {/* Pricing Note */}
          <p className="text-center text-xs text-slate-500">
            Payments coming soon. All Pro features are currently unlocked and free to use during our public launch.
          </p>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          TASTEFUL ABSTRACT GRAPHIC (Academic Lab Lattice Constellation)
      ───────────────────────────────────────────────────────────── */}
      <div className="bg-[#060918] py-8 border-t border-white/[0.06] overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 flex flex-col items-center text-center space-y-3">
          <svg className="w-full max-w-md h-16 opacity-75" viewBox="0 0 400 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="40" y1="30" x2="140" y2="20" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
            <line x1="140" y1="20" x2="260" y2="40" stroke="#6366f1" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
            <line x1="260" y1="40" x2="360" y2="30" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
            <circle cx="40" cy="30" r="5" fill="#1e293b" stroke="#3b82f6" strokeWidth="2" />
            <circle cx="140" cy="20" r="7" fill="#1e293b" stroke="#6366f1" strokeWidth="2" />
            <circle cx="260" cy="40" r="7" fill="#1e293b" stroke="#3b82f6" strokeWidth="2" />
            <circle cx="360" cy="30" r="5" fill="#1e293b" stroke="#6366f1" strokeWidth="2" />
            <text x="40" y="48" fill="#94a3b8" fontSize="8" textAnchor="middle">Coursework</text>
            <text x="140" y="38" fill="#94a3b8" fontSize="8" textAnchor="middle">LaTeX Dossier</text>
            <text x="260" y="58" fill="#94a3b8" fontSize="8" textAnchor="middle">OpenAlex Citation</text>
            <text x="360" y="48" fill="#94a3b8" fontSize="8" textAnchor="middle">Research Lab</text>
          </svg>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          5. FINAL CALL TO ACTION (Hero-Style Deep Midnight Container)
      ───────────────────────────────────────────────────────────── */}
      <section className="bg-[#050816] text-white py-20 sm:py-24 relative overflow-hidden border-t border-white/10">
        {/* Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-r from-blue-600/20 via-indigo-600/15 to-purple-600/20 blur-[120px] rounded-full -z-10"
        />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 sm:space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-xs font-semibold text-indigo-300">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Open for Spring &amp; Summer Research Cohorts</span>
          </div>

          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
            Ready to land your dream research position?
          </h2>

          <p className="text-xs sm:text-sm md:text-base text-slate-300/80 max-w-xl mx-auto leading-relaxed">
            Build your publication-ready CV, find professors doing research you care about, and send
            citation-grounded cold emails in minutes.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm shadow-xl shadow-blue-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Start Building Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Honest Trust Guarantees */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 pt-2 text-xs text-slate-400 font-medium">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Free for individual students</span>
            </span>
            <span className="text-slate-600">•</span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>No credit card required</span>
            </span>
            <span className="text-slate-600">•</span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Powered by OpenAlex</span>
            </span>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          6. FOOTER
      ───────────────────────────────────────────────────────────── */}
      <footer className="bg-[#030612] text-slate-400 py-14 sm:py-16 border-t border-white/[0.06] text-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
            {/* Brand column (2 cols) */}
            <div className="md:col-span-2 space-y-4">
              <Link href="/" className="flex items-center gap-2 text-white">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-sm font-black text-white shadow-md shadow-blue-600/30">
                  P
                </span>
                <span className="font-extrabold text-lg text-white tracking-tight">
                  Pursue
                </span>
              </Link>

              <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                The scholarly operating and research intelligence infrastructure designed for
                ambitious undergraduates and postgraduates.
              </p>

              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Academic Systems: All Systems Operational</span>
              </div>
            </div>

            {/* Links Column 1 */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                Platform
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/profile-builder" className="hover:text-white transition-colors">
                    Scholarly Dossiers
                  </Link>
                </li>
                <li>
                  <Link href="/outreach-wizard" className="hover:text-white transition-colors">
                    Cold Outreach Engine
                  </Link>
                </li>
                <li>
                  <Link href="/outreach-tracker" className="hover:text-white transition-colors">
                    CRM &amp; Status Pipeline
                  </Link>
                </li>
                <li>
                  <Link href="/cv-studio" className="hover:text-white transition-colors">
                    LaTeX CV Studio
                  </Link>
                </li>
              </ul>
            </div>

            {/* Links Column 2 */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                Integrations
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/professor-directory" className="hover:text-white transition-colors">
                    OpenAlex Directory API
                  </Link>
                </li>
                <li>
                  <span className="text-slate-500">NSF &amp; NIH Grant Database</span>
                </li>
                <li>
                  <span className="text-slate-500">PubMed &amp; ArXiv Sync</span>
                </li>
                <li>
                  <span className="text-slate-500">Google Scholar Indexing</span>
                </li>
              </ul>
            </div>

            {/* Links Column 3 */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                Standards &amp; Legal
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <span className="text-slate-500">FERPA Compliant Vault</span>
                </li>
                <li>
                  <span className="text-slate-500">Institutional Review Protocols</span>
                </li>
                <li>
                  <span className="text-slate-500">Researcher Privacy Shield</span>
                </li>
                <li>
                  <span className="text-slate-500">Terms of Academic Service</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <p>&copy; {new Date().getFullYear()} Pursue Academic Technologies Inc. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <span className="hover:text-slate-400">DOAJ Open Citations</span>
              <span className="hover:text-slate-400">OpenAlex Knowledge Base</span>
              <span className="hover:text-slate-400">Academic Integrity Declaration</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
