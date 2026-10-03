'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Menu,
  X,
  ChevronDown,
  FileCode2,
  Telescope,
  Kanban,
  Brain,
  GraduationCap,
  Sparkles,
  Building2,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function MarketingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productDropdownOpen, setProductDropdownOpen] = useState(false);
  const [solutionsDropdownOpen, setSolutionsDropdownOpen] = useState(false);
  const productTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const solutionsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Close dropdowns when scrolling
  useEffect(() => {
    const handleScroll = () => {
      setProductDropdownOpen(false);
      setSolutionsDropdownOpen(false);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleProductEnter = () => {
    if (productTimeoutRef.current) clearTimeout(productTimeoutRef.current);
    setProductDropdownOpen(true);
  };
  const handleProductLeave = () => {
    productTimeoutRef.current = setTimeout(() => {
      setProductDropdownOpen(false);
    }, 150);
  };

  const handleSolutionsEnter = () => {
    if (solutionsTimeoutRef.current) clearTimeout(solutionsTimeoutRef.current);
    setSolutionsDropdownOpen(true);
  };
  const handleSolutionsLeave = () => {
    solutionsTimeoutRef.current = setTimeout(() => {
      setSolutionsDropdownOpen(false);
    }, 150);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/[0.08] bg-[#060918]/85 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white transition-opacity hover:opacity-90"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-sm font-black text-white shadow-md shadow-blue-600/30">
            P
          </span>
          <span>Pursue</span>
        </Link>

        {/* Desktop Nav Items */}
        <div className="hidden items-center gap-1 md:flex">
          {/* Product Dropdown */}
          <div
            className="relative"
            onMouseEnter={handleProductEnter}
            onMouseLeave={handleProductLeave}
          >
            <button
              type="button"
              onClick={() => setProductDropdownOpen((v) => !v)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors',
                productDropdownOpen
                  ? 'text-white bg-white/[0.08]'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
              )}
            >
              <span>Product</span>
              <ChevronDown
                className={cn(
                  'w-3.5 h-3.5 transition-transform duration-200 text-slate-400',
                  productDropdownOpen && 'rotate-180 text-white'
                )}
              />
            </button>

            {productDropdownOpen && (
              <div className="absolute top-full left-0 mt-1.5 w-72 rounded-2xl border border-white/10 bg-[#080d20] p-2.5 shadow-2xl shadow-black/80 backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-150">
                <Link
                  href="#features-cv"
                  onClick={() => setProductDropdownOpen(false)}
                  className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-white/[0.06] transition-colors group"
                >
                  <div className="mt-0.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 p-1.5 text-indigo-400 group-hover:text-indigo-300">
                    <FileCode2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">LaTeX CV Studio</div>
                    <div className="text-[11px] text-slate-400 leading-tight">
                      Scholarly dossiers &amp; faculty-reviewed templates
                    </div>
                  </div>
                </Link>

                <Link
                  href="#features-faculty"
                  onClick={() => setProductDropdownOpen(false)}
                  className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-white/[0.06] transition-colors group"
                >
                  <div className="mt-0.5 rounded-lg bg-blue-500/10 border border-blue-500/20 p-1.5 text-blue-400 group-hover:text-blue-300">
                    <Telescope className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">Faculty Intelligence</div>
                    <div className="text-[11px] text-slate-400 leading-tight">
                      OpenAlex 250M+ verified works &amp; lab index
                    </div>
                  </div>
                </Link>

                <Link
                  href="#features-crm"
                  onClick={() => setProductDropdownOpen(false)}
                  className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-white/[0.06] transition-colors group"
                >
                  <div className="mt-0.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 p-1.5 text-indigo-400 group-hover:text-indigo-300">
                    <Kanban className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">Outreach CRM</div>
                    <div className="text-[11px] text-slate-400 leading-tight">
                      Gmail sync &amp; candidate pipeline tracking
                    </div>
                  </div>
                </Link>

                <Link
                  href="#features-synthesis"
                  onClick={() => setProductDropdownOpen(false)}
                  className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-white/[0.06] transition-colors group"
                >
                  <div className="mt-0.5 rounded-lg bg-blue-500/10 border border-blue-500/20 p-1.5 text-blue-400 group-hover:text-blue-300">
                    <Brain className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">Paper Synthesis AI</div>
                    <div className="text-[11px] text-slate-400 leading-tight">
                      Connect your background to recent publications
                    </div>
                  </div>
                </Link>
              </div>
            )}
          </div>

          {/* Solutions Dropdown */}
          <div
            className="relative"
            onMouseEnter={handleSolutionsEnter}
            onMouseLeave={handleSolutionsLeave}
          >
            <button
              type="button"
              onClick={() => setSolutionsDropdownOpen((v) => !v)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors',
                solutionsDropdownOpen
                  ? 'text-white bg-white/[0.08]'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
              )}
            >
              <span>Solutions</span>
              <ChevronDown
                className={cn(
                  'w-3.5 h-3.5 transition-transform duration-200 text-slate-400',
                  solutionsDropdownOpen && 'rotate-180 text-white'
                )}
              />
            </button>

            {solutionsDropdownOpen && (
              <div className="absolute top-full left-0 mt-1.5 w-64 rounded-2xl border border-white/10 bg-[#080d20] p-2.5 shadow-2xl shadow-black/80 backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-150">
                <Link
                  href="#how-it-works"
                  onClick={() => setSolutionsDropdownOpen(false)}
                  className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-white/[0.06] transition-colors group"
                >
                  <div className="mt-0.5 rounded-lg bg-blue-500/10 border border-blue-500/20 p-1.5 text-blue-400 group-hover:text-blue-300">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">For Undergraduates</div>
                    <div className="text-[11px] text-slate-400 leading-tight">
                      First research positions &amp; summer fellowships
                    </div>
                  </div>
                </Link>

                <Link
                  href="#how-it-works"
                  onClick={() => setSolutionsDropdownOpen(false)}
                  className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-white/[0.06] transition-colors group"
                >
                  <div className="mt-0.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 p-1.5 text-indigo-400 group-hover:text-indigo-300">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">For Grad Applicants</div>
                    <div className="text-[11px] text-slate-400 leading-tight">
                      Direct-to-PhD &amp; MS advisor outreach
                    </div>
                  </div>
                </Link>

                <Link
                  href="#pricing"
                  onClick={() => setSolutionsDropdownOpen(false)}
                  className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-white/[0.06] transition-colors group"
                >
                  <div className="mt-0.5 rounded-lg bg-slate-500/10 border border-slate-500/20 p-1.5 text-slate-300 group-hover:text-white">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">For Research Labs</div>
                    <div className="text-[11px] text-slate-400 leading-tight">
                      Applicant intake &amp; department dossiers
                    </div>
                  </div>
                </Link>
              </div>
            )}
          </div>

          {/* Pricing anchor */}
          <Link
            href="#pricing"
            className="rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            Pricing
          </Link>
        </div>

        {/* Right Action Buttons */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>Start Building Free</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          className="md:hidden p-1.5 text-slate-300 hover:text-white focus:outline-hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile Navigation Drawer */}
      <div
        className={cn(
          'md:hidden overflow-hidden transition-all duration-300 border-t border-white/[0.08] bg-[#060918]',
          mobileOpen ? 'max-h-[30rem] opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <div className="flex flex-col gap-1 px-4 pb-5 pt-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 py-1">
            Product
          </div>
          <Link
            href="#features-cv"
            className="py-1.5 px-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.05]"
            onClick={() => setMobileOpen(false)}
          >
            LaTeX CV Studio
          </Link>
          <Link
            href="#features-faculty"
            className="py-1.5 px-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.05]"
            onClick={() => setMobileOpen(false)}
          >
            Faculty Intelligence
          </Link>
          <Link
            href="#features-crm"
            className="py-1.5 px-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.05]"
            onClick={() => setMobileOpen(false)}
          >
            Outreach CRM &amp; Pipeline
          </Link>

          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 py-1 mt-2">
            Explore
          </div>
          <Link
            href="#how-it-works"
            className="py-1.5 px-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.05]"
            onClick={() => setMobileOpen(false)}
          >
            How it works
          </Link>
          <Link
            href="#pricing"
            className="py-1.5 px-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.05]"
            onClick={() => setMobileOpen(false)}
          >
            Pricing
          </Link>

          <div className="pt-3 mt-2 border-t border-white/[0.08] flex flex-col gap-2">
            <Link
              href="/login"
              className="py-2 px-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.05]"
              onClick={() => setMobileOpen(false)}
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center py-2.5 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-md shadow-blue-600/30 hover:bg-blue-500"
              onClick={() => setMobileOpen(false)}
            >
              Start Building Free
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
