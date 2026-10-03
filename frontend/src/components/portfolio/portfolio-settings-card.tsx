'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Globe,
  Copy,
  Check,
  ExternalLink,
  Save,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Sparkles,
  HelpCircle,
  Eye,
  X,
} from 'lucide-react';
import { usePortfolioSettings, useUpdatePortfolioSettings } from '@/hooks/use-portfolio-settings';
import { useCurrentStudent } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

function extractErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const axiosError = error as { response?: { data?: { message?: string | string[] } } };
    const msg = axiosError.response?.data?.message;
    if (msg) {
      return Array.isArray(msg) ? msg.join(', ') : msg;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An error occurred. Please try again.';
}

interface PortfolioSettingsCardProps {
  className?: string;
  suggestedName?: string;
  onClose?: () => void;
}

export function PortfolioSettingsCard({
  className,
  suggestedName,
  onClose,
}: PortfolioSettingsCardProps) {
  const { data: student } = useCurrentStudent();
  const {
    data: settings,
    isLoading: isSettingsLoading,
    isError: isSettingsError,
    error: settingsError,
    refetch: refetchSettings,
  } = usePortfolioSettings();

  const updateMutation = useUpdatePortfolioSettings();

  // Slug input state
  const [slugInput, setSlugInput] = useState<string>('');
  const [isSlugDirty, setIsSlugDirty] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Copy state
  const [hasCopied, setHasCopied] = useState<boolean>(false);

  // Unpublish confirmation state
  const [showUnpublishConfirm, setShowUnpublishConfirm] = useState<boolean>(false);

  // Determine base URL
  const baseUrl =
    process.env.NEXT_PUBLIC_FRONTEND_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://pursue.app');

  const currentSlug = settings?.slug || settings?.portfolioSlug || '';
  const isPublished = Boolean(settings?.isPortfolioPublished);

  // Sync initial slug from settings
  useEffect(() => {
    if (settings) {
      const activeSlug = settings.slug || settings.portfolioSlug || '';
      setSlugInput(activeSlug);
      setIsSlugDirty(false);
      setValidationError(null);
      setBackendError(null);
    }
  }, [settings]);

  // Auto-dismiss success notification
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Validate slug inline
  const validateSlug = (val: string): string | null => {
    if (!val || val.trim().length === 0) {
      return 'Slug cannot be empty.';
    }
    if (val.length < 3) {
      return 'Slug must be at least 3 characters long.';
    }
    if (val.length > 50) {
      return 'Slug cannot exceed 50 characters.';
    }
    // Only lowercase letters, numbers, and hyphens
    if (!/^[a-z0-9-]+$/.test(val)) {
      return 'Only lowercase letters, numbers, and hyphens are allowed.';
    }
    if (val.startsWith('-') || val.endsWith('-')) {
      return 'Slug cannot begin or end with a hyphen.';
    }
    if (val.includes('--')) {
      return 'Slug cannot contain consecutive hyphens.';
    }
    return null;
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Automatically convert to lowercase and remove spaces
    const rawVal = e.target.value.toLowerCase().replace(/\s+/g, '-');
    setSlugInput(rawVal);
    setIsSlugDirty(rawVal !== currentSlug);
    setBackendError(null);

    const err = validateSlug(rawVal);
    setValidationError(err);
  };

  // Auto-suggest slug from student name
  const handleUseSuggestedSlug = () => {
    const nameToUse = suggestedName || student?.name || '';
    if (!nameToUse) return;
    const clean = nameToUse
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    if (clean) {
      setSlugInput(clean);
      setIsSlugDirty(clean !== currentSlug);
      setBackendError(null);
      setValidationError(validateSlug(clean));
    }
  };

  // Copy link handler
  const handleCopyLink = () => {
    if (!currentSlug) return;
    const fullUrl = `${baseUrl}/portfolio/${currentSlug}`;
    navigator.clipboard.writeText(fullUrl);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2200);
  };

  // Save new slug
  const handleSaveSlug = async () => {
    setBackendError(null);
    const err = validateSlug(slugInput);
    if (err) {
      setValidationError(err);
      return;
    }

    try {
      await updateMutation.mutateAsync({
        slug: slugInput,
      });
      setIsSlugDirty(false);
      setSuccessMessage('Portfolio URL slug saved successfully!');
    } catch (error: unknown) {
      const msg = extractErrorMessage(error);
      setBackendError(msg);
    }
  };

  // Primary toggle: Publish / Unpublish
  const handleTogglePublish = async () => {
    setBackendError(null);

    // If currently published, show confirm or toggle off
    if (isPublished) {
      setShowUnpublishConfirm(true);
      return;
    }

    // If unpublished and no slug is set, require slug first
    const activeSlug = slugInput || currentSlug;
    const err = validateSlug(activeSlug);
    if (!activeSlug || err) {
      setValidationError(err || 'Please enter a valid slug before publishing your portfolio.');
      // Auto-suggest if empty
      if (!slugInput) {
        handleUseSuggestedSlug();
      }
      return;
    }

    try {
      // If user modified the slug, save slug and publish together
      const payload: { slug?: string; isPortfolioPublished: boolean } = {
        isPortfolioPublished: true,
      };
      if (activeSlug !== currentSlug) {
        payload.slug = activeSlug;
      }

      await updateMutation.mutateAsync(payload);
      setIsSlugDirty(false);
      setSuccessMessage('Your portfolio is now LIVE and publicly accessible!');
    } catch (error: unknown) {
      const msg = extractErrorMessage(error);
      setBackendError(msg);
    }
  };

  // Confirm unpublish action
  const handleConfirmUnpublish = async () => {
    try {
      await updateMutation.mutateAsync({
        isPortfolioPublished: false,
      });
      setShowUnpublishConfirm(false);
      setSuccessMessage('Portfolio unpublished. It is now private and invisible to the public.');
    } catch (error: unknown) {
      const msg = extractErrorMessage(error);
      setBackendError(msg);
    }
  };

  // ─── 1. SKELETON LOADING STATE ─────────────────────────────────────────────
  if (isSettingsLoading) {
    return (
      <div
        className={cn(
          'w-full bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 sm:p-6 animate-pulse space-y-5',
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-200" />
            <div className="space-y-1.5">
              <div className="h-4 w-36 bg-slate-200 rounded" />
              <div className="h-3 w-64 bg-slate-100 rounded" />
            </div>
          </div>
          <div className="h-7 w-28 bg-slate-200 rounded-full" />
        </div>
        <div className="h-10 w-full bg-slate-100 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 h-10 bg-slate-100 rounded-xl" />
          <div className="h-10 bg-slate-200 rounded-xl" />
        </div>
      </div>
    );
  }

  // ─── 2. ERROR STATE ────────────────────────────────────────────────────────
  if (isSettingsError) {
    return (
      <div
        className={cn(
          'w-full bg-rose-50/80 rounded-2xl border border-rose-200 p-5 sm:p-6 text-rose-800 shadow-sm',
          className
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-rose-900">
                Failed to load portfolio settings
              </h3>
              <p className="text-xs text-rose-700 mt-0.5">
                {settingsError?.message || 'Could not connect to the settings server.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => refetchSettings()}
            className="px-3.5 py-1.5 rounded-xl bg-white border border-rose-300 text-xs font-semibold text-rose-700 hover:bg-rose-100/50 shadow-2xs transition-colors shrink-0"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const livePreviewUrl = `${baseUrl}/portfolio/${slugInput || 'your-slug'}`;
  const publishedUrl = currentSlug ? `${baseUrl}/portfolio/${currentSlug}` : '';

  return (
    <div
      className={cn(
        'w-full bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden transition-all',
        className
      )}
    >
      {/* ─── CARD HEADER ────────────────────────────────────────────────────── */}
      <div className="px-5 py-4 sm:px-6 sm:py-4.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-xs">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
                Portfolio Settings
              </h2>
              {/* Status Indicator Pill */}
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-colors',
                  isPublished
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                    : 'bg-amber-50 text-amber-700 border-amber-200/80'
                )}
              >
                <span
                  className={cn(
                    'w-1.5 h-1.5 rounded-full',
                    isPublished ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                  )}
                />
                <span>{isPublished ? 'LIVE • PUBLISHED' : 'DRAFT • UNPUBLISHED'}</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage your personal public URL and control who can see your portfolio.
            </p>
          </div>
        </div>

        {/* Primary Toggle: Publish / Unpublish */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            type="button"
            onClick={handleTogglePublish}
            disabled={updateMutation.isPending}
            className={cn(
              'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all disabled:opacity-50 active:scale-[0.98]',
              isPublished
                ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/25'
            )}
          >
            {updateMutation.isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isPublished ? (
              <Eye className="w-3.5 h-3.5 text-slate-300" />
            ) : (
              <Globe className="w-3.5 h-3.5" />
            )}
            <span>{isPublished ? 'Unpublish' : 'Publish Portfolio'}</span>
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors"
              title="Close settings panel"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* ─── SUCCESS / CONFIRM / ERROR BANNERS ─────────────────────────────── */}
        {successMessage && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center justify-between gap-2 animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          </div>
        )}

        {backendError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{backendError}</span>
          </div>
        )}

        {/* Unpublish Inline Confirmation */}
        {showUnpublishConfirm && (
          <div className="p-4 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-900 space-y-2.5 animate-in fade-in">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-amber-950">Are you sure you want to unpublish?</p>
                <p className="text-amber-800 mt-0.5">
                  Your public portfolio page will return a 404 and anyone visiting your link will no longer see your profile.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowUnpublishConfirm(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-amber-100/60 transition-colors"
              >
                Keep Published
              </button>
              <button
                type="button"
                onClick={handleConfirmUnpublish}
                disabled={updateMutation.isPending}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-2xs transition-colors"
              >
                {updateMutation.isPending ? 'Unpublishing...' : 'Confirm Unpublish'}
              </button>
            </div>
          </div>
        )}

        {/* ─── PUBLISHED PUBLIC URL DISPLAY (IF PUBLISHED) ───────────────────── */}
        {isPublished && (
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                <span>Your Public Portfolio Link</span>
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                Publicly Accessible
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="flex-1 flex items-center bg-white border border-emerald-300/80 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 shadow-2xs overflow-hidden">
                <span className="truncate select-all">{publishedUrl}</span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {/* Copy Link Button */}
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900 shadow-2xs transition-all"
                  title="Copy link to clipboard"
                >
                  {hasCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>

                {/* Open in New Tab Button */}
                <Link
                  href={`/portfolio/${currentSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-600 text-slate-700 shadow-2xs transition-all"
                  title="Open portfolio in a new tab"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ─── SLUG EDITOR ──────────────────────────────────────────────────── */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <span>Personal URL Slug</span>
              <span className="text-slate-400 font-normal">
                (letters, numbers, hyphens)
              </span>
            </label>

            {(!currentSlug || slugInput !== student?.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-')) && (
              <button
                type="button"
                onClick={handleUseSuggestedSlug}
                className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors self-start sm:self-auto"
              >
                <Sparkles className="w-3 h-3" />
                <span>Suggest from my name</span>
              </button>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              {/* Slug Input with Prefix */}
              <div
                className={cn(
                  'flex-1 flex items-center rounded-xl border bg-slate-50/60 px-3 py-2 text-xs transition-all',
                  validationError
                    ? 'border-rose-300 focus-within:border-rose-500 focus-within:ring-2 focus-within:ring-rose-500/20'
                    : 'border-slate-200 focus-within:border-indigo-600 focus-within:ring-2 focus-within:ring-indigo-600/20'
                )}
              >
                <span className="text-slate-400 font-mono select-none shrink-0">
                  {baseUrl}/portfolio/
                </span>
                <input
                  type="text"
                  value={slugInput}
                  onChange={handleSlugChange}
                  placeholder="alex-chen"
                  className="flex-1 bg-transparent font-semibold font-mono text-slate-900 focus:outline-none ml-0.5 min-w-0"
                />
              </div>

              {/* Save Slug Button */}
              <button
                type="button"
                onClick={handleSaveSlug}
                disabled={!isSlugDirty || Boolean(validationError) || updateMutation.isPending}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold shadow-2xs transition-all shrink-0',
                  isSlugDirty && !validationError
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200/60'
                )}
              >
                {updateMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>Save Slug</span>
              </button>
            </div>

            {/* Validation Message */}
            {validationError ? (
              <p className="text-xs text-rose-600 font-medium flex items-center gap-1.5 animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{validationError}</span>
              </p>
            ) : (
              /* Live URL Preview */
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <span>Live URL preview:</span>
                <span className="font-mono text-slate-600 truncate">{livePreviewUrl}</span>
              </div>
            )}
          </div>
        </div>

        {/* ─── HELPER TIPS ──────────────────────────────────────────────────── */}
        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between text-[11px] text-slate-400 gap-2">
          <div className="flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>
              Tip: Use a simple, memorable handle (e.g. <code>firstname-lastname</code>) for professors and recruiters.
            </span>
          </div>
          {isPublished && (
            <span className="text-slate-500 font-medium">
              Updates to your profile reflect immediately.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
