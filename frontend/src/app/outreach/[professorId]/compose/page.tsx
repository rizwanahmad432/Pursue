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
  Building2,
  GraduationCap,
  Check,
} from 'lucide-react';
import { useWizardStore } from '@/store/wizard-store';
import {
  useGenerateDraft,
  useRegenerateDraft,
  useUpdateDraft,
  useMarkSent,
  useSendViaGmail,
} from '@/hooks/use-outreach';
import { toast } from '@/lib/toast';
import type { OutreachDraft } from '@/types/outreach';

function OutreachComposeContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const professorId = (params?.professorId as string) || '';

  const {
    selectedProfessor,
    selectedUniversity,
    targetField,
    targetDegree,
  } = useWizardStore();

  const [draft, setDraft] = useState<OutreachDraft | null>(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [copied, setCopied] = useState(false);
  const [isSavedNotice, setIsSavedNotice] = useState(false);

  const generateMutation = useGenerateDraft();
  const regenerateMutation = useRegenerateDraft();
  const updateMutation = useUpdateDraft();
  const markSentMutation = useMarkSent();
  const sendViaGmailMutation = useSendViaGmail();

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
      professorId &&
      !draft &&
      !generateMutation.isPending &&
      !generateMutation.isError &&
      !generateMutation.data
    ) {
      generateMutation.mutate(professorId, {
        onSuccess: (data) => {
          setDraft(data);
          setSubject(data.subject);
          setBody(data.body);
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [professorId]);

  const handleGenerate = () => {
    generateMutation.mutate(professorId, {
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
      { id: draft.id, payload: { subject, body } },
      {
        onSuccess: (data) => {
          setDraft(data);
          setIsSavedNotice(true);
          setTimeout(() => setIsSavedNotice(false), 2500);
          toast.success('Draft saved successfully');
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
        toast.success('Draft marked as sent manually');
      },
    });
  };

  const handleSendViaGmail = () => {
    if (!draft?.id) return;
    sendViaGmailMutation.mutate(draft.id, {
      onSuccess: (data) => {
        setDraft(data);
        toast.success(
          'Outreach email successfully sent from your Gmail account!',
          'Sent via Gmail',
        );
        router.push('/outreach-tracker');
      },
      onError: (err: unknown) => {
        const errObj = err as { response?: { data?: { message?: string } } };
        const msg =
          errObj?.response?.data?.message ||
          'Failed to send via Gmail. Please check your connection.';
        toast.error(msg, 'Sending Error');
      },
    });
  };

  // Check professor email availability
  const professorEmail = draft?.professor?.email?.trim();
  const hasProfessorEmail = Boolean(professorEmail);

  // Calculate body word count
  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;
  const isLoading = generateMutation.isPending || regenerateMutation.isPending;
  const isError = generateMutation.isError || regenerateMutation.isError;
  const genErr = generateMutation.error as { response?: { data?: { message?: string } } } | null;
  const regenErr = regenerateMutation.error as { response?: { data?: { message?: string } } } | null;
  const errorMessage =
    genErr?.response?.data?.message ||
    regenErr?.response?.data?.message ||
    "Couldn't generate a draft right now, try again.";

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-20">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/outreach-wizard"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Wizard</span>
            </Link>

            <div className="h-4 w-px bg-slate-200" />

            <span className="font-extrabold text-sm text-slate-900 tracking-tight flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-indigo-600" />
              <span>Outreach Composer</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/outreach-tracker"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              Outreach Tracker →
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
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Professor & Context Header Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 font-black text-xl flex items-center justify-center shrink-0 shadow-2xs">
              {(selectedProfessor?.name || draft?.professor?.name || 'Prof.')
                .replace(/^(Dr\.|Prof\.|Professor)\s+/i, '')
                .slice(0, 2)
                .toUpperCase()}
            </div>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 border border-emerald-200/80 text-emerald-700">
                <CheckCircle2 className="w-3 h-3" />
                <span>Verified Professor &amp; Papers Linked</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                {selectedProfessor?.name ||
                  draft?.professor?.name ||
                  'Faculty Member'}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {selectedProfessor?.institution ||
                      draft?.professor?.university ||
                      selectedUniversity?.name}
                  </span>
                </span>
                <span className="flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="font-semibold text-indigo-700">
                    {targetDegree || 'PhD'} in {targetField || 'Research'}
                  </span>
                </span>
                {professorEmail && (
                  <span className="flex items-center gap-1 text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md font-mono text-[11px]">
                    <Mail className="w-3 h-3 text-slate-400" />
                    {professorEmail}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full md:w-auto">
            {draft && (
              <button
                type="button"
                onClick={handleRegenerate}
                disabled={isLoading}
                className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-all shadow-2xs cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${regenerateMutation.isPending ? 'animate-spin text-indigo-600' : ''}`}
                />
                <span>
                  {regenerateMutation.isPending ? 'Generating...' : 'Regenerate'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopy}
              disabled={!body}
              className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-all shadow-2xs cursor-pointer disabled:opacity-50"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy Text</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs space-y-4 animate-pulse">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
              <Sparkles className="w-7 h-7 animate-spin" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-slate-900">
                Crafting Your Personalized Outreach Email...
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Analyzing the professor&apos;s recent publications, linking your
                projects and background, and synthesizing a targeted cold email.
              </p>
            </div>
          </div>
        )}

        {/* Error State with Retry */}
        {!isLoading && isError && (
          <div className="bg-white rounded-3xl border border-amber-200 p-8 shadow-xs space-y-4">
            <div className="flex items-start gap-3.5 text-amber-900">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold">
                  Couldn&apos;t generate a draft right now
                </h3>
                <p className="text-xs text-amber-700">{errorMessage}</p>
                <p className="text-xs text-slate-500 pt-1">
                  Ensure GEMINI_API_KEY or GROQ_API_KEY is configured in your
                  backend environment.
                </p>
              </div>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleGenerate}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            </div>
          </div>
        )}

        {/* Composer Editor Card */}
        {!isLoading && draft && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 border border-indigo-200/60 text-indigo-700">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>AI Generated Draft</span>
                </div>
                {draft.status === 'sent' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Sent</span>
                  </span>
                )}
                {draft.status === 'replied' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-600 text-white">
                    <Check className="w-3 h-3" />
                    <span>Replied</span>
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

            {/* Subject Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="email-subject"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500"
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
                  className="block text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  Email Body
                </label>
                <span className="text-[11px] text-slate-400">
                  You can edit the text directly before sending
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
                  {draft.status !== 'sent' && draft.status !== 'replied' ? (
                    <>
                      {/* Manual Fallback: Mark as Sent (for professors with no email on file or offline outreach) */}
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
                      {hasProfessorEmail ? (
                        <button
                          type="button"
                          onClick={handleSendViaGmail}
                          disabled={sendViaGmailMutation.isPending}
                          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-xs shadow-indigo-600/25 transition-all cursor-pointer disabled:opacity-50"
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
                          <button
                            type="button"
                            disabled
                            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-slate-200 text-slate-400 text-xs font-semibold cursor-not-allowed opacity-75"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Send via Gmail</span>
                          </button>
                          <div className="absolute right-0 bottom-full mb-2 hidden group-hover:block w-64 p-2 bg-slate-900 text-white text-[11px] rounded-lg shadow-lg pointer-events-none z-20 text-center">
                            This professor has no public email — copy and send manually
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>
                        Sent{' '}
                        {draft.sentAt
                          ? `(${new Date(draft.sentAt).toLocaleDateString()})`
                          : ''}
                      </span>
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

export default function OutreachComposePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
            <span className="text-xs text-slate-500 font-medium">Loading composer...</span>
          </div>
        </div>
      }
    >
      <OutreachComposeContent />
    </Suspense>
  );
}
