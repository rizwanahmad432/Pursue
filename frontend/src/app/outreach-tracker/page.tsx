'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Mail,
  Send,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Building2,
  ArrowRight,
  Sparkles,
  Inbox,
  Eye,
  Check,
  X,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import {
  useOutreachList,
  useMarkReplied,
  useMarkNoResponse,
  useMarkFollowUpSent,
} from '@/hooks/use-outreach';
import {
  useGmailStatus,
  connectGmail,
  useDisconnectGmail,
} from '@/hooks/use-gmail';
import { toast } from '@/lib/toast';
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

function OutreachTrackerContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<OutreachItem | null>(null);
  const [followUpItem, setFollowUpItem] = useState<OutreachItem | null>(null);
  const [followUpBody, setFollowUpBody] = useState<string>('');

  const { data: gmailStatus } = useGmailStatus();
  const isGmailConnected = Boolean(gmailStatus?.isGmailConnected);
  const disconnectMutation = useDisconnectGmail();

  const {
    data: outreachData,
    isLoading,
    isRefetching,
    refetch,
    dataUpdatedAt,
  } = useOutreachList(activeTab, { refetchInterval: 20000 });

  const markRepliedMutation = useMarkReplied();
  const markNoResponseMutation = useMarkNoResponse();
  const markFollowUpSentMutation = useMarkFollowUpSent();

  // One-time toast for ?gmailConnected=true
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('gmailConnected') === 'true') {
        toast.success(
          'Your Gmail account is now connected! You can send emails directly.',
          'Gmail Connected',
        );
        urlParams.delete('gmailConnected');
        const newQuery = urlParams.toString();
        const newUrl =
          window.location.pathname + (newQuery ? `?${newQuery}` : '');
        window.history.replaceState({}, '', newUrl);
      }
    }
  }, [searchParams]);

  // Status Change Highlighting
  const prevStatusesRef = useRef<Map<string, string>>(new Map());
  const [highlightedIds, setHighlightedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!outreachData?.list) return;

    const currentMap = new Map<string, string>();
    const newlyChanged = new Set<string>();

    outreachData.list.forEach((item) => {
      currentMap.set(item.id, item.status);
      const prevStatus = prevStatusesRef.current.get(item.id);

      if (prevStatus && prevStatus !== item.status) {
        newlyChanged.add(item.id);
        if (item.status === 'replied') {
          toast.success(
            `New reply received from ${item.professor?.name || 'Professor'}!`,
            'Reply Detected ✨',
          );
        }
      }
    });

    prevStatusesRef.current = currentMap;

    if (newlyChanged.size > 0) {
      setHighlightedIds((prev) => {
        const next = new Set(prev);
        newlyChanged.forEach((id) => next.add(id));
        return next;
      });
      const timer = setTimeout(() => {
        setHighlightedIds((prev) => {
          const next = new Set(prev);
          newlyChanged.forEach((id) => next.delete(id));
          return next;
        });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [outreachData]);

  // "Updated Xs ago" ticker
  const [secondsAgo, setSecondsAgo] = useState(0);
  useEffect(() => {
    const updateTicker = () => {
      if (dataUpdatedAt) {
        setSecondsAgo(Math.max(0, Math.floor((Date.now() - dataUpdatedAt) / 1000)));
      }
    };
    updateTicker();
    const interval = setInterval(updateTicker, 1000);
    return () => clearInterval(interval);
  }, [dataUpdatedAt]);

  const handleDisconnect = () => {
    if (confirm('Are you sure you want to disconnect Gmail?')) {
      disconnectMutation.mutate(undefined, {
        onSuccess: () => {
          toast.info('Gmail disconnected.');
        },
      });
    }
  };

  const openFollowUpModal = (item: OutreachItem) => {
    setFollowUpItem(item);
    const profName = item.professor?.name || 'Professor';
    setFollowUpBody(
      `Dear ${profName},\n\nI hope this email finds you well. I wanted to follow up briefly regarding my previous email about prospective research opportunities in your group.\n\nI remain very enthusiastic about your work and would appreciate any brief guidance when your schedule permits.\n\nSincerely,\n[Your Name]`,
    );
  };

  const handleSendFollowUp = async () => {
    if (!followUpItem) return;
    try {
      await markFollowUpSentMutation.mutateAsync(followUpItem.id);
      toast.success('Follow-up marked as sent. Tracker timer reset!');
      setFollowUpItem(null);
    } catch {
      toast.error('Failed to update follow-up status.');
    }
  };

  const summary = {
    total: outreachData?.total || 0,
    sent: outreachData?.sent || 0,
    replied: outreachData?.replied || 0,
    followUpsDue: outreachData?.followUpsDue || 0,
    noResponse: outreachData?.noResponse || 0,
    drafted: outreachData?.drafted || 0,
  };

  const tabs = [
    { id: 'all', label: 'All', count: summary.total },
    { id: 'awaiting', label: 'Awaiting Reply', count: summary.sent },
    { id: 'replied', label: 'Replied', count: summary.replied },
    { id: 'follow_ups_due', label: 'Follow-up Due', count: summary.followUpsDue },
    { id: 'no_response', label: 'No Response', count: summary.noResponse },
    { id: 'drafted', label: 'Drafts', count: summary.drafted },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-20">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-xs shadow-indigo-600/30"
            >
              P
            </Link>
            <div className="h-4 w-px bg-slate-200" />
            <span className="font-extrabold text-sm text-slate-900 tracking-tight flex items-center gap-1.5">
              <Inbox className="w-4 h-4 text-indigo-600" />
              <span>Outreach Tracker</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/outreach-wizard"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>New Outreach</span>
            </Link>
            <Link
              href="/dashboard"
              className="text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Page Title & Gmail Status Bar */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Live Automatic Tracking</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Active Outreach Pipeline
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
              Real-time monitoring of outreach emails, faculty replies, and scheduled
              follow-ups directly synced with your student Gmail.
            </p>
          </div>

          {/* Right Header Status / Gmail Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full md:w-auto">
            {isGmailConnected ? (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200/90 rounded-2xl px-3.5 py-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-2xs shadow-emerald-500/50" />
                <span className="text-xs font-bold text-emerald-800">
                  Gmail Connected
                </span>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  disabled={disconnectMutation.isPending}
                  className="text-[11px] text-slate-400 hover:text-rose-600 underline ml-2 transition-colors cursor-pointer"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => connectGmail()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs shadow-indigo-600/25 transition-all cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Connect Gmail</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600 transition-colors shadow-2xs"
              title="Refresh now"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefetching ? 'animate-spin text-indigo-600' : 'text-slate-400'}`}
              />
              <span className="text-[11px] text-slate-400">
                {secondsAgo === 0 ? 'Just now' : `${secondsAgo}s ago`}
              </span>
            </button>
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all shadow-2xs cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-slate-900/10'
                    : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs animate-pulse flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 w-full md:w-auto">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-slate-100 rounded w-48" />
                    <div className="h-3 bg-slate-50 rounded w-64" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-6 w-20 bg-slate-100 rounded-full" />
                  <div className="h-8 w-24 bg-slate-100 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && (!outreachData?.list || outreachData.list.length === 0) && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
              <Mail className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-slate-900">
                No outreach emails found
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {activeTab === 'all'
                  ? 'No outreach sent yet. Launch the Outreach Wizard to target faculty and compose AI drafts.'
                  : `No records matching the filter "${activeTab}".`}
              </p>
            </div>
            <div className="pt-2">
              <Link
                href="/outreach-wizard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs shadow-indigo-600/25 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Launch Outreach Wizard</span>
              </Link>
            </div>
          </div>
        )}

        {/* Outreach List Rows */}
        {!isLoading && outreachData?.list && outreachData.list.length > 0 && (
          <div className="space-y-3.5">
            {outreachData.list.map((item) => {
              const isHighlighted = highlightedIds.has(item.id);
              const prof = item.professor;

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-3xl border p-5 sm:p-6 shadow-xs transition-all duration-700 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 ${
                    isHighlighted
                      ? 'border-emerald-400 bg-emerald-50/30 ring-2 ring-emerald-400/40'
                      : 'border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  {/* Left: Avatar + Professor details */}
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    <ProfessorAvatar
                      name={prof?.name || 'Faculty Member'}
                      photoUrl={prof?.photoUrl}
                      size="md"
                    />

                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900 truncate">
                          {prof?.name || 'Faculty Member'}
                        </h3>

                        {/* Status Badge */}
                        {item.status === 'sent' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                            <Send className="w-3 h-3 text-blue-600" />
                            <span>Sent</span>
                          </span>
                        )}

                        {item.status === 'replied' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-300">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Replied</span>
                          </span>
                        )}

                        {item.status === 'no_response' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            <AlertCircle className="w-3 h-3 text-amber-600" />
                            <span>No Response</span>
                          </span>
                        )}

                        {item.status === 'drafted' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            <Clock className="w-3 h-3 text-slate-500" />
                            <span>Draft</span>
                          </span>
                        )}

                        {/* Follow-up Due Alert Pill */}
                        {item.status === 'sent' && item.followUpDue && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 animate-pulse">
                            <AlertTriangle className="w-3 h-3 text-rose-600" />
                            <span>! Follow-up Due</span>
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{prof?.university || 'Academic Institution'}</span>
                          {prof?.country && (
                            <CountryFlag country={prof.country} size="xs" className="ml-1" />
                          )}
                        </span>

                        <span className="text-slate-300">•</span>

                        <span className="truncate max-w-xs text-slate-600 font-medium">
                          &ldquo;{item.subject}&rdquo;
                        </span>

                        <span className="text-slate-300">•</span>

                        <span className="text-slate-400">
                          {item.sentAt
                            ? `Sent ${formatRelativeTime(item.sentAt)}`
                            : `Created ${formatRelativeTime(item.generatedAt)}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto justify-end">
                    {/* View Email Content Modal Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors shadow-2xs cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-400" />
                      <span>View</span>
                    </button>

                    {/* External Gmail Thread link */}
                    {item.gmailThreadId && (
                      <a
                        href={`https://mail.google.com/mail/u/0/#inbox/${item.gmailThreadId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors shadow-2xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                        <span>Gmail Thread</span>
                      </a>
                    )}

                    {/* Contextual Action 1: If status is 'sent' and follow-up is due */}
                    {item.status === 'sent' && item.followUpDue && (
                      <button
                        type="button"
                        onClick={() => openFollowUpModal(item)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs shadow-rose-600/20 transition-all cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Send Follow-up</span>
                      </button>
                    )}

                    {/* Contextual Action 2: If status is 'sent' and no follow-up due yet */}
                    {item.status === 'sent' && !item.followUpDue && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            markRepliedMutation.mutate(item.id, {
                              onSuccess: () =>
                                toast.success('Marked outreach as replied!'),
                            })
                          }
                          disabled={markRepliedMutation.isPending}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                          title="Override as replied"
                        >
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Mark Replied</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            markNoResponseMutation.mutate(item.id, {
                              onSuccess: () =>
                                toast.info('Marked as no response.'),
                            })
                          }
                          disabled={markNoResponseMutation.isPending}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Override as no response"
                        >
                          <span>No Response</span>
                        </button>
                      </div>
                    )}

                    {/* Contextual Action 3: If status is 'drafted' */}
                    {item.status === 'drafted' && (
                      <Link
                        href={`/outreach/${item.professorId}/compose`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors"
                      >
                        <span>Resume Draft</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Modal: View Email Content */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedItem.professor?.name || 'Professor Outreach'}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedItem.professor?.university} •{' '}
                  {selectedItem.professor?.email || 'No email on file'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Subject Line
                </label>
                <div className="font-semibold text-sm text-slate-800 pt-0.5">
                  {selectedItem.subject}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Email Body
                </label>
                <div className="mt-1 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs leading-relaxed text-slate-700 whitespace-pre-wrap font-sans">
                  {selectedItem.body}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="text-[11px] text-slate-400">
                {selectedItem.sentAt
                  ? `Sent: ${new Date(selectedItem.sentAt).toLocaleString()}`
                  : `Created: ${new Date(selectedItem.generatedAt).toLocaleString()}`}
              </div>

              <div className="flex items-center gap-2">
                {selectedItem.gmailThreadId && (
                  <a
                    href={`https://mail.google.com/mail/u/0/#inbox/${selectedItem.gmailThreadId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                    <span>Open in Gmail</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Quick Follow-up Composer */}
      {followUpItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Follow-up Due</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Follow-up to {followUpItem.professor?.name || 'Professor'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setFollowUpItem(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600">
                Follow-up Note / Email Body
              </label>
              <textarea
                rows={7}
                value={followUpBody}
                onChange={(e) => setFollowUpBody(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 text-xs leading-relaxed text-slate-800 outline-none transition-all resize-y"
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <span className="text-[11px] text-slate-400">
                Resets the follow-up timer for this professor.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFollowUpItem(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSendFollowUp}
                  disabled={markFollowUpSentMutation.isPending}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs shadow-indigo-600/25 transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {markFollowUpSentMutation.isPending
                      ? 'Saving...'
                      : 'Mark Follow-up Sent'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OutreachTrackerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
            <span className="text-xs text-slate-500 font-medium">Loading tracker...</span>
          </div>
        </div>
      }
    >
      <OutreachTrackerContent />
    </Suspense>
  );
}
