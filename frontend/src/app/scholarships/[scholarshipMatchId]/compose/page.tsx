'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  Sparkles,
  Mail,
  ArrowLeft,
  CheckCircle2,
  Copy,
  RefreshCw,
  Save,
  Send,
  AlertCircle,
  GraduationCap,
  Globe,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import {
  useGenerateScholarshipEmail,
  useRegenerateScholarshipEmail,
  useUpdateScholarshipEmailDraft,
  useMarkScholarshipEmailSent,
  useSendScholarshipEmailViaGmail,
} from '@/hooks/use-scholarships';
import { useGmailStatus } from '@/hooks/use-gmail';
import { toast } from '@/lib/toast';
import type { ScholarshipEmailDraft } from '@/types/scholarship';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ScholarshipComposeContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const scholarshipMatchId = (params?.scholarshipMatchId as string) || '';

  const { data: gmailStatus } = useGmailStatus();
  const isGmailConnected = Boolean(gmailStatus?.isGmailConnected);

  const [draft, setDraft] = useState<ScholarshipEmailDraft | null>(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [toEmail, setToEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const [isSavedNotice, setIsSavedNotice] = useState(false);

  const generateMutation = useGenerateScholarshipEmail();
  const regenerateMutation = useRegenerateScholarshipEmail();
  const updateMutation = useUpdateScholarshipEmailDraft();
  const markSentMutation = useMarkScholarshipEmailSent();
  const sendViaGmailMutation = useSendScholarshipEmailViaGmail();

  // One-time toast and clean URL on ?gmailConnected=true
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('gmailConnected') === 'true') {
        toast.success('Gmail connected successfully!', 'Authorized');
        urlParams.delete('gmailConnected');
        const newQuery = urlParams.toString();
        const newUrl =
          window.location.pathname + (newQuery ? `?${newQuery}` : '');
        window.history.replaceState({}, '', newUrl);
      }
    }
  }, [searchParams]);

  // Trigger generation automatically on mount if no draft yet
  useEffect(() => {
    if (
      scholarshipMatchId &&
      !draft &&
      !generateMutation.isPending &&
      !generateMutation.isError &&
      !generateMutation.data
    ) {
      generateMutation.mutate(scholarshipMatchId, {
        onSuccess: (data) => {
          setDraft(data);
          setSubject(data.subject);
          setBody(data.body);
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scholarshipMatchId]);

  const handleGenerate = () => {
    generateMutation.mutate(scholarshipMatchId, {
      onSuccess: (data) => {
        setDraft(data);
        setSubject(data.subject);
        setBody(data.body);
      },
    });
  };

  const handleRegenerate = () => {
    if (!draft?.id) return;
    regenerateMutation.mutate(draft.id, {
      onSuccess: (data) => {
        setDraft(data);
        setSubject(data.subject);
        setBody(data.body);
      },
    });
  };

  const handleSave = () => {
    if (!draft?.id) return;
    updateMutation.mutate(
      { draftId: draft.id, data: { subject, body } },
      {
        onSuccess: (data) => {
          setDraft(data);
          setIsSavedNotice(true);
          setTimeout(() => setIsSavedNotice(false), 2500);
        },
      },
    );
  };

  const handleCopy = () => {
    const fullText = `Subject: ${subject}\n\n${body}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    toast.success('Email text copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleMarkSent = () => {
    if (!draft?.id) return;
    markSentMutation.mutate(draft.id, {
      onSuccess: (data) => {
        setDraft(data);
      },
    });
  };

  const handleSendViaGmail = () => {
    if (!draft?.id) return;
    if (!toEmail.trim() || !EMAIL_REGEX.test(toEmail.trim())) {
      toast.error('Please enter a valid recipient email address first.');
      return;
    }

    sendViaGmailMutation.mutate(
      { draftId: draft.id, to: toEmail.trim() },
      {
        onSuccess: (data) => {
          setDraft(data.draft);
          setTimeout(() => {
            router.push('/dashboard');
          }, 1500);
        },
      },
    );
  };

  const match = draft?.scholarshipMatch;
  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;
  const isLoading = generateMutation.isPending || regenerateMutation.isPending;
  const isError = generateMutation.isError || regenerateMutation.isError;
  const isToEmailValid = EMAIL_REGEX.test(toEmail.trim());

  const extractDomain = (url?: string) => {
    if (!url) return 'web';
    try {
      return new URL(url).hostname.replace(/^www\./i, '');
    } catch {
      return 'web';
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-20">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </Link>

            <div className="h-4 w-px bg-slate-200" />

            <span className="font-extrabold text-sm text-slate-900 tracking-tight flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-indigo-600" />
              <span>Scholarship Application Composer</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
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
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Scholarship Opportunity Banner Card */}
        {match && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 flex-1 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 shadow-2xs">
                <GraduationCap className="w-7 h-7" />
              </div>

              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 border border-indigo-200/80 text-indigo-700">
                  <Sparkles className="w-3 h-3 text-indigo-600" />
                  <span>Scholarship Opportunity</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 leading-tight break-words">
                  {match.title}
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-0.5">
                  <span className="flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-slate-400" />
                    <span>{extractDomain(match.sourceUrl)}</span>
                  </span>
                  {(match.scholarshipDegreeLevel || match.degree) && (
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                      {match.scholarshipDegreeLevel || match.degree}
                    </span>
                  )}
                  {match.country && (
                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-semibold text-[11px]">
                      {match.country}
                    </span>
                  )}
                  {match.deadline && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 font-bold text-[11px]">
                      <Calendar className="w-3 h-3 text-amber-600" />
                      <span>Deadline: {match.deadline}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
              <a
                href={match.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all shadow-2xs"
              >
                <span>View Source Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={handleCopy}
                disabled={!body || isLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all shadow-2xs cursor-pointer disabled:opacity-50"
              >
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                <span>{copied ? 'Copied!' : 'Copy Email'}</span>
              </button>

              <button
                type="button"
                onClick={handleRegenerate}
                disabled={isLoading || !draft?.id}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-all shadow-2xs cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
                />
                <span>Regenerate</span>
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto animate-pulse">
              <Sparkles className="w-6 h-6 animate-spin" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                Tailoring Scholarship Application Email...
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Our 5-layer AI chain is analyzing your academic achievements, research profile, and this scholarship&apos;s criteria.
              </p>
            </div>
          </div>
        )}

        {/* Error State */}
        {isError && !isLoading && (
          <div className="bg-white rounded-3xl border border-rose-200 p-8 text-center shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                Draft Generation Failed
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                We could not generate the scholarship draft right now. Please check your network and try again.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>
          </div>
        )}

        {/* Composer Editor Card */}
        {!isLoading && draft && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 border border-indigo-200/60 text-indigo-700">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>AI Generated Application Draft</span>
                </div>
                {draft.status === 'sent' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Sent</span>
                  </span>
                )}
              </div>

              {/* Word Count Indicator */}
              <div className="flex items-center gap-2 text-xs">
                <span
                  className={`font-mono font-medium ${
                    wordCount > 180 ? 'text-amber-600' : 'text-slate-500'
                  }`}
                >
                  {wordCount} words
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-slate-400">~180 max recommended</span>
              </div>
            </div>

            {/* Recipient Input Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="recipient-email"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600"
              >
                Recipient Email (Admissions / Scholarship Office)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="recipient-email"
                  type="email"
                  value={toEmail}
                  onChange={(e) => setToEmail(e.target.value)}
                  placeholder="e.g. scholarships@university.edu or admissions@college.ox.ac.uk"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 text-sm font-semibold text-slate-900 outline-none transition-all shadow-2xs"
                />
              </div>
              <p className="text-[11px] text-slate-400">
                Enter the contact email you found on the scholarship opportunity page.
              </p>
            </div>

            {/* Subject Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="email-subject"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600"
              >
                Email Subject Line
              </label>
              <input
                id="email-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject line..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 text-sm font-semibold text-slate-900 outline-none transition-all shadow-2xs"
              />
            </div>

            {/* Email Body Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="email-body"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Application Email Body
                </label>
                <span className="text-[11px] text-slate-400">
                  Review and customize directly before sending
                </span>
              </div>
              <textarea
                id="email-body"
                rows={11}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Draft body..."
                className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 text-sm leading-relaxed text-slate-800 outline-none transition-all shadow-2xs font-normal resize-y"
              />
            </div>

            {/* Bottom Action Toolbar */}
            <div className="pt-4 border-t border-slate-100">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={updateMutation.isPending}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-all shadow-2xs cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5 text-slate-500" />
                    <span>
                      {updateMutation.isPending ? 'Saving...' : 'Save Draft'}
                    </span>
                  </button>

                  {isSavedNotice && (
                    <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Saved!</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
                  {draft.status !== 'sent' ? (
                    <>
                      {/* Manual Fallback: Mark as Sent */}
                      <button
                        type="button"
                        onClick={handleMarkSent}
                        disabled={markSentMutation.isPending}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all shadow-2xs cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
                        <span>
                          {markSentMutation.isPending
                            ? 'Marking...'
                            : 'Mark as Sent (Manual)'}
                        </span>
                      </button>

                      {/* Primary Action: Send via Gmail */}
                      {isGmailConnected ? (
                        <button
                          type="button"
                          onClick={handleSendViaGmail}
                          disabled={
                            !isToEmailValid || sendViaGmailMutation.isPending
                          }
                          className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
                            isToEmailValid && !sendViaGmailMutation.isPending
                              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-indigo-600/25 cursor-pointer'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed opacity-75'
                          }`}
                          title={
                            !isToEmailValid
                              ? 'Enter a valid recipient email address first'
                              : 'Send this application email directly from your connected Gmail'
                          }
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>
                            {sendViaGmailMutation.isPending
                              ? 'Sending via Gmail...'
                              : 'Send via Gmail'}
                          </span>
                        </button>
                      ) : (
                        <div className="relative group">
                          <Link
                            href="/connect-gmail"
                            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold shadow-xs hover:from-indigo-500 hover:to-violet-500 transition-all cursor-pointer"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Connect Gmail to Send</span>
                          </Link>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Application Marked as Sent</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function ScholarshipComposePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-500 text-xs">
          Loading composer...
        </div>
      }
    >
      <ScholarshipComposeContent />
    </Suspense>
  );
}
