'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  Mail,
  Send,
  CheckCircle2,
  Clock,
  ExternalLink,
  Copy,
  Check,
  RotateCcw,
  ArrowRight,
  TrendingUp,
  Globe,
  Lock,
  Square,
  FileText,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useCurrentStudent } from '@/hooks/use-auth';
import { useDashboardData } from '@/hooks/use-dashboard';
import { useOutreachList } from '@/hooks/use-outreach';
import { toast } from '@/lib/toast';
import { AppNavbar } from '@/components/app-navbar';
import { ProfessorAvatar } from '@/components/professor-avatar';
import { CountryFlag } from '@/components/country-flag';
import type { OutreachItem } from '@/types/outreach';

function formatRelativeTime(dateStr?: string | null): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return date.toLocaleDateString();
}

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { data: student, isLoading: isStudentLoading } = useCurrentStudent();
  const {
    data: dashboardData,
    isLoading: isDashboardLoading,
    isError,
    refetch,
  } = useDashboardData();

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  // Local UI States
  const [pipelineTab, setPipelineTab] = useState<'all' | 'awaiting' | 'replied'>('all');
  const [isCopiedUrl, setIsCopiedUrl] = useState(false);
  const [isActivityCleared, setIsActivityCleared] = useState(false);

  // Outreach list for the pipeline card
  const { data: outreachListResponse } = useOutreachList(pipelineTab, {
    refetchInterval: 30000,
  });

  if (!isAuthenticated) return null;

  const displayName = student?.name ?? user?.name ?? 'Scholar';

  const handleCopyPortfolioUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setIsCopiedUrl(true);
    toast.success('Portfolio link copied to clipboard!');
    setTimeout(() => setIsCopiedUrl(false), 2000);
  };

  const handleExportDossier = () => {
    toast.info('Export Dossier PDF feature is coming soon in Phase 3!', 'Coming Soon');
  };

  const completionPct = dashboardData?.profileCompletion?.percentage ?? 0;
  let strengthLabel = 'Just getting started';
  let strengthColor = 'text-amber-600 bg-amber-50 border-amber-200';
  if (completionPct >= 80) {
    strengthLabel = 'Strong profile';
    strengthColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';
  } else if (completionPct >= 50) {
    strengthLabel = 'Almost there!';
    strengthColor = 'text-indigo-700 bg-indigo-50 border-indigo-200';
  }

  // Circular progress calculations (radius 36)
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionPct / 100) * circumference;

  const activePipelineItems: OutreachItem[] = (outreachListResponse?.list || []).slice(0, 3);
  const totalInFilter =
    pipelineTab === 'awaiting'
      ? dashboardData?.outreachSummary?.sent || 0
      : pipelineTab === 'replied'
        ? dashboardData?.outreachSummary?.replied || 0
        : dashboardData?.outreachSummary?.total || 0;

  const followUpsCount = dashboardData?.outreachSummary?.followUpsDue || 0;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col justify-between">
      {/* ─────────────────────────────────────────────────────────────
          1. TOP NAVBAR
      ───────────────────────────────────────────────────────────── */}
      <AppNavbar />

      {/* ─────────────────────────────────────────────────────────────
          MAIN CONTENT AREA
      ───────────────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8 flex-1 w-full">
        {/* Loading Skeletons */}
        {(isDashboardLoading || isStudentLoading) && (
          <div className="space-y-6 animate-pulse">
            <div className="h-32 bg-white rounded-3xl border border-slate-200/80 p-6" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="h-56 bg-white rounded-3xl border border-slate-200/80" />
              <div className="h-56 bg-white rounded-3xl border border-slate-200/80" />
              <div className="h-56 bg-white rounded-3xl border border-slate-200/80" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 h-72 bg-white rounded-3xl border border-slate-200/80" />
              <div className="h-72 bg-white rounded-3xl border border-slate-200/80" />
            </div>
          </div>
        )}

        {/* Error Fallback */}
        {!isDashboardLoading && isError && (
          <div className="bg-white rounded-3xl border border-amber-200 p-8 shadow-xs flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 text-amber-900">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <h3 className="text-sm font-bold">Unable to load telemetry</h3>
                <p className="text-xs text-amber-700">
                  We couldn&apos;t connect to your dashboard metrics. Please try again.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Loaded Dashboard Content */}
        {!isDashboardLoading && !isError && dashboardData && (
          <>
            {/* ─────────────────────────────────────────────────────────
                2. WELCOME BANNER
            ───────────────────────────────────────────────────────── */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
              <div className="space-y-2 z-10">
                {/* Eyebrow status pill */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold bg-indigo-50 border border-indigo-200/70 text-indigo-700">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600" />
                  </span>
                  <span>Academic Outreach Command</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                  Welcome back, {displayName}
                </h1>

                {/* Subtitle */}
                <p className="text-xs sm:text-sm text-slate-500 max-w-2xl leading-relaxed">
                  {followUpsCount > 0 ? (
                    <span className="text-rose-600 font-semibold">
                      You have {followUpsCount} outreach follow-up
                      {followUpsCount > 1 ? 's' : ''} awaiting response today.
                    </span>
                  ) : dashboardData.outreachSummary.sent > 0 ? (
                    `Your outreach pipeline is active with ${dashboardData.outreachSummary.sent} faculty contact${dashboardData.outreachSummary.sent > 1 ? 's' : ''} under review.`
                  ) : (
                    'Your scholarly workspace is ready — begin by exploring universities and reaching out to faculty.'
                  )}
                </p>
              </div>

              {/* Action Buttons Top-Right */}
              <div className="flex flex-wrap items-center gap-3 shrink-0 z-10 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleExportDossier}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  <span>Export Dossier</span>
                </button>

                <Link
                  href="/outreach-wizard"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-xs shadow-indigo-600/25 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>New Outreach</span>
                </Link>
              </div>
            </div>

            {/* ─────────────────────────────────────────────────────────
                3. THREE-COLUMN STAT CARD ROW
            ───────────────────────────────────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* LEFT: Profile Strength Card */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Profile Strength
                    </h3>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${strengthColor}`}
                    >
                      {strengthLabel}
                    </span>
                  </div>

                  {/* Circular Progress Ring */}
                  <div className="flex items-center justify-center py-2">
                    <div className="relative w-24 h-24 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 88 88">
                        {/* Background track */}
                        <circle
                          cx="44"
                          cy="44"
                          r={radius}
                          stroke="currentColor"
                          strokeWidth="7"
                          className="text-slate-100"
                          fill="transparent"
                        />
                        {/* Progress stroke */}
                        <circle
                          cx="44"
                          cy="44"
                          r={radius}
                          stroke="currentColor"
                          strokeWidth="7"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                          strokeLinecap="round"
                          className="text-indigo-600 transition-all duration-1000 ease-out"
                          fill="transparent"
                        />
                      </svg>
                      <div className="absolute flex flex-col items-center justify-center text-center">
                        <span className="text-xl font-black text-slate-900 tracking-tight">
                          {completionPct}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Checklist of missing items */}
                  <div className="space-y-1.5 pt-1">
                    {dashboardData.profileCompletion.missingItems.length > 0 ? (
                      dashboardData.profileCompletion.missingItems
                        .slice(0, 3)
                        .map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50/80 px-2.5 py-1.5 rounded-xl border border-slate-100"
                          >
                            <Square className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{item}</span>
                          </div>
                        ))
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-xl border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="font-semibold">
                          All profile sections completed!
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <Link
                  href="/profile-builder"
                  className="inline-flex items-center justify-between text-xs font-bold text-indigo-600 hover:text-indigo-700 pt-2 border-t border-slate-100 transition-colors"
                >
                  <span>Open Profile Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* MIDDLE: Public Scholarly URL Card */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Public Scholarly URL
                    </h3>
                    {dashboardData.cvPortfolioStatus.portfolioPublished ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <Globe className="w-3 h-3 text-emerald-600" />
                        <span>Public</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                        <Lock className="w-3 h-3 text-slate-500" />
                        <span>Private</span>
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">
                    Your digital academic dossier showcasing research publications, CV,
                    and verified student credentials.
                  </p>

                  {/* Portfolio URL Box */}
                  {dashboardData.cvPortfolioStatus.portfolioPublished &&
                  dashboardData.cvPortfolioStatus.portfolioUrl ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-700 truncate">
                        <span className="truncate">
                          {dashboardData.cvPortfolioStatus.portfolioUrl}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyPortfolioUrl(
                              dashboardData.cvPortfolioStatus.portfolioUrl!,
                            )
                          }
                          className="p-1 hover:bg-slate-200 rounded-md transition-colors text-slate-500 shrink-0"
                          title="Copy Link"
                        >
                          {isCopiedUrl ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <a
                        href={dashboardData.cvPortfolioStatus.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Preview Live Portfolio</span>
                      </a>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-2">
                      <p className="text-xs text-slate-600 font-medium">
                        Publish your portfolio to get a shareable scholarly link.
                      </p>
                      <Link
                        href="/cv-studio"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-2xs transition-colors"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Publish in Studio</span>
                      </Link>
                    </div>
                  )}
                </div>

                <Link
                  href="/cv-studio"
                  className="inline-flex items-center justify-between text-xs font-bold text-indigo-600 hover:text-indigo-700 pt-2 border-t border-slate-100 transition-colors"
                >
                  <span>Settings &amp; Themes</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* RIGHT: Outreach Telemetry Card */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Outreach Telemetry
                    </h3>
                    <TrendingUp className="w-4 h-4 text-indigo-600" />
                  </div>

                  {/* Two stat blocks */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Total Sent
                      </span>
                      <span className="text-2xl font-black text-slate-900">
                        {dashboardData.outreachSummary.sent}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100/80">
                      <span className="block text-[11px] font-bold text-indigo-700 uppercase tracking-wider">
                        Responses
                      </span>
                      <span className="text-2xl font-black text-indigo-700">
                        {dashboardData.outreachSummary.replied}
                      </span>
                    </div>
                  </div>

                  {/* Response Rate Big Number */}
                  <div className="pt-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-semibold text-slate-500">
                        Response Rate
                      </span>
                      <span className="text-3xl font-black tracking-tight text-slate-900">
                        {dashboardData.responseRate}%
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 pt-1">
                      Tracked across verified faculty contacts
                    </p>
                  </div>
                </div>

                <Link
                  href="/outreach-tracker"
                  className="inline-flex items-center justify-between text-xs font-bold text-indigo-600 hover:text-indigo-700 pt-2 border-t border-slate-100 transition-colors"
                >
                  <span>View Telemetry Pipeline</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* ─────────────────────────────────────────────────────────
                4. TWO-COLUMN MAIN SECTION
            ───────────────────────────────────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* LEFT (wider: col-span-2) — Active Outreach Pipeline */}
              <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-xs space-y-6">
                {/* Header with filter tabs */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                      Active Outreach Pipeline
                    </h2>
                    <p className="text-xs text-slate-500">
                      Recent communication statuses and unreplied follow-ups
                    </p>
                  </div>

                  {/* Filter Tabs */}
                  <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200/80 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setPipelineTab('all')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        pipelineTab === 'all'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      All ({dashboardData.outreachSummary.total})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPipelineTab('awaiting')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        pipelineTab === 'awaiting'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Awaiting ({dashboardData.outreachSummary.sent})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPipelineTab('replied')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        pipelineTab === 'replied'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Replied ({dashboardData.outreachSummary.replied})
                    </button>
                  </div>
                </div>

                {/* Pipeline List Rows (Up to 3 items) */}
                <div className="space-y-3">
                  {activePipelineItems.length > 0 ? (
                    activePipelineItems.map((item) => {
                      const prof = item.professor;

                      return (
                        <div
                          key={item.id}
                          className="p-4 rounded-2xl border border-slate-200/70 hover:border-slate-300 bg-white hover:bg-slate-50/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs"
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <ProfessorAvatar
                              name={prof?.name || 'Faculty Member'}
                              photoUrl={prof?.photoUrl}
                              size="sm"
                              className="rounded-xl shadow-2xs shrink-0"
                            />
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-sm text-slate-900 truncate">
                                  {prof?.name || 'Faculty Member'}
                                </span>

                                {/* Status badge */}
                                {item.status === 'sent' && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                    <Send className="w-2.5 h-2.5 text-blue-600" />
                                    <span>Sent</span>
                                  </span>
                                )}
                                {item.status === 'replied' && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                                    <span>Replied</span>
                                  </span>
                                )}
                                {item.status === 'drafted' && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                    <Clock className="w-2.5 h-2.5 text-slate-400" />
                                    <span>Draft</span>
                                  </span>
                                )}
                                {item.status === 'sent' && item.followUpDue && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                    <span>! Follow-up Due</span>
                                  </span>
                                )}
                              </div>

                              <p className="text-xs text-slate-500 truncate flex items-center gap-1.5">
                                {prof?.country && (
                                  <CountryFlag country={prof.country} size="xs" />
                                )}
                                <span>{prof?.university || 'Academic Institution'}</span>
                                <span className="text-slate-300">•</span>
                                <span className="text-slate-400 font-medium truncate">
                                  &ldquo;{item.subject}&rdquo;
                                </span>
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {item.sentAt
                                  ? `Sent ${formatRelativeTime(item.sentAt)}`
                                  : `Created ${formatRelativeTime(item.generatedAt)}`}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                            {item.status === 'sent' && item.followUpDue ? (
                              <Link
                                href="/outreach-tracker"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-2xs transition-colors"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Send Follow-up</span>
                              </Link>
                            ) : item.status === 'drafted' ? (
                              <Link
                                href={`/outreach/${item.professorId}/compose`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-2xs transition-colors"
                              >
                                <span>Edit Draft</span>
                              </Link>
                            ) : (
                              <Link
                                href="/outreach-tracker"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
                              >
                                <span>View Thread</span>
                              </Link>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-8 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 space-y-3">
                      <Mail className="w-8 h-8 text-slate-400 mx-auto" />
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-800">
                          No outreach yet — start your first one
                        </p>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto">
                          Search verified faculty in your field and generate AI cold emails
                          in minutes.
                        </p>
                      </div>
                      <Link
                        href="/outreach-wizard"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Launch Outreach Wizard</span>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Pipeline Card Footer */}
                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                  <span>
                    Showing {Math.min(3, activePipelineItems.length)} of {totalInFilter} active
                    contacts
                  </span>
                  <Link
                    href="/outreach-tracker"
                    className="font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors"
                  >
                    <span>Open Outreach Tracker</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* RIGHT (narrower) — Stacked Cards */}
              <div className="space-y-6">
                {/* 1. Recent Activity Card */}
                <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-bold text-slate-900">Recent Activity</h3>
                    {!isActivityCleared && dashboardData.recentActivity.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setIsActivityCleared(true)}
                        className="text-[11px] text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    {!isActivityCleared && dashboardData.recentActivity.length > 0 ? (
                      dashboardData.recentActivity.map((act, idx) => (
                        <div key={idx} className="flex items-start gap-3 text-xs">
                          <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-0.5 border border-slate-200/60">
                            {act.type === 'replied' ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            ) : act.type === 'portfolio_published' ? (
                              <Globe className="w-3.5 h-3.5 text-indigo-600" />
                            ) : (
                              <Send className="w-3.5 h-3.5 text-blue-600" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1 leading-snug">
                            <p className="text-slate-800 font-medium truncate">
                              {act.message}
                            </p>
                            <span className="text-[10px] text-slate-400">
                              {formatRelativeTime(act.timestamp)}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 py-3 text-center">
                        No recent activity recorded.
                      </p>
                    )}
                  </div>

                  <Link
                    href="/outreach-tracker"
                    className="block text-center text-xs font-bold text-indigo-600 hover:text-indigo-700 pt-2 border-t border-slate-100 transition-colors"
                  >
                    View Complete Audit Log →
                  </Link>
                </div>

                {/* 2. Upcoming Follow-ups Card */}
                <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-bold text-slate-900">Upcoming Follow-ups</h3>
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                  </div>

                  <div className="space-y-3">
                    {dashboardData.upcomingFollowUps.length > 0 ? (
                      dashboardData.upcomingFollowUps.map((fu, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-2xl bg-rose-50/50 border border-rose-100 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate">
                              {fu.professorName}
                            </p>
                            <span className="text-[11px] text-rose-700 font-medium">
                              Sent {fu.daysSinceSent}d ago • Follow-up due
                            </span>
                          </div>
                          <Link
                            href="/outreach-tracker"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] shrink-0 transition-colors"
                          >
                            <span>Send</span>
                          </Link>
                        </div>
                      ))
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-slate-500 py-3 bg-slate-50 rounded-2xl p-3 border border-slate-100">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>No follow-ups due right now.</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* ─────────────────────────────────────────────────────────────
          5. FOOTER
      ───────────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-200/80 bg-white py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-semibold text-slate-700">
              All systems operational
            </span>
            <span>•</span>
            <span>Live sync active</span>
          </div>

          <div className="flex items-center gap-6">
            <Link
              href="/professor-directory"
              className="hover:text-indigo-600 transition-colors"
            >
              Academic Outreach Guidelines
            </Link>
            <Link
              href="/dashboard"
              onClick={(e) => {
                e.preventDefault();
                toast.info('Documentation portal is being refreshed for academic users.');
              }}
              className="hover:text-indigo-600 transition-colors"
            >
              Documentation
            </Link>
            <span>&copy; {new Date().getFullYear()} Pursue Inc.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
