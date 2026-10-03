'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  FileText,
  Globe,
  Download,
  Edit3,
  ExternalLink,
  Copy,
  Check,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Monitor,
  Smartphone,
  Sparkles,
  Code,
  Eye,
  Loader2,
  AlertCircle,
  X,
  Settings2,
  ChevronDown,
  ChevronUp,
  UploadCloud,
  ShieldCheck,
  ArrowLeft,
  Trash2,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useCurrentStudent } from '@/hooks/use-auth';
import { useProfile } from '@/hooks/use-profile';
import { useCvStudio } from '@/hooks/use-cv-studio';
import { PublicPortfolioView } from '@/components/portfolio/public-portfolio-view';
import { PortfolioSettingsCard } from '@/components/portfolio/portfolio-settings-card';
import { CvUploadCard } from '@/components/profile-builder/cv-upload-card';
import { toast } from '@/lib/toast';
import type { PublicPortfolioData } from '@/lib/portfolio-api';

// Miniature visual layout thumbnail swatch for CV themes
function CvThemeSwatch({
  theme,
  active,
}: {
  theme: 'Minimal' | 'Academic' | 'Modern' | 'Compact';
  active: boolean;
}) {
  if (theme === 'Minimal') {
    return (
      <div
        className={`w-6 h-7 rounded-[3px] border p-0.5 flex flex-col gap-0.5 shrink-0 transition-colors ${
          active ? 'border-indigo-600 bg-white shadow-2xs' : 'border-slate-300 bg-slate-50'
        }`}
      >
        <div className="h-1 w-full bg-indigo-600 rounded-[1px]" />
        <div className="h-0.5 w-3/4 bg-slate-400 rounded-[1px]" />
        <div className="h-[1px] w-full bg-slate-200 mt-0.5" />
        <div className="h-0.5 w-full bg-slate-300 rounded-[1px]" />
        <div className="h-0.5 w-5/6 bg-slate-300 rounded-[1px]" />
      </div>
    );
  }
  if (theme === 'Academic') {
    return (
      <div
        className={`w-6 h-7 rounded-[3px] border p-0.5 flex flex-col items-center gap-0.5 shrink-0 transition-colors ${
          active ? 'border-indigo-600 bg-white shadow-2xs' : 'border-slate-300 bg-slate-50'
        }`}
      >
        <div className="h-0.5 w-4 bg-slate-800 rounded-[1px] mt-0.5" />
        <div className="h-0.5 w-3 bg-slate-400 rounded-[1px]" />
        <div className="h-[1px] w-full bg-slate-400 mt-0.5" />
        <div className="h-0.5 w-full bg-slate-300 rounded-[1px]" />
        <div className="h-0.5 w-full bg-slate-300 rounded-[1px]" />
      </div>
    );
  }
  if (theme === 'Modern') {
    return (
      <div
        className={`w-6 h-7 rounded-[3px] border overflow-hidden flex shrink-0 transition-colors ${
          active ? 'border-indigo-600 bg-white shadow-2xs' : 'border-slate-300 bg-slate-50'
        }`}
      >
        <div className="w-2 h-full bg-slate-800 p-0.5 flex flex-col gap-0.5">
          <div className="w-1.5 h-1.5 rounded-full bg-sky-400 mx-auto" />
          <div className="h-0.5 w-full bg-slate-500 rounded-[1px]" />
        </div>
        <div className="flex-1 p-0.5 flex flex-col gap-0.5">
          <div className="h-1 w-3/4 bg-indigo-600 rounded-[1px]" />
          <div className="h-0.5 w-full bg-slate-300 rounded-[1px]" />
          <div className="h-0.5 w-5/6 bg-slate-300 rounded-[1px]" />
        </div>
      </div>
    );
  }
  // Compact
  return (
    <div
      className={`w-6 h-7 rounded-[3px] border p-0.5 flex flex-col gap-0.5 shrink-0 transition-colors ${
        active ? 'border-indigo-600 bg-white shadow-2xs' : 'border-slate-300 bg-slate-50'
      }`}
    >
      <div className="h-1 w-full bg-blue-600 rounded-[1px]" />
      <div className="grid grid-cols-2 gap-0.5 mt-0.5">
        <div className="h-0.5 bg-slate-400 rounded-[1px]" />
        <div className="h-0.5 bg-slate-400 rounded-[1px]" />
        <div className="h-0.5 bg-slate-300 rounded-[1px]" />
        <div className="h-0.5 bg-slate-300 rounded-[1px]" />
        <div className="h-0.5 bg-slate-300 rounded-[1px]" />
        <div className="h-0.5 bg-slate-300 rounded-[1px]" />
      </div>
    </div>
  );
}

// Miniature visual layout thumbnail swatch for Portfolio themes
function PortfolioThemeSwatch({
  theme,
  active,
}: {
  theme: 'Modern' | 'Classic';
  active: boolean;
}) {
  if (theme === 'Modern') {
    return (
      <div
        className={`w-6 h-6 rounded-md border p-0.5 flex flex-col justify-between shrink-0 transition-colors ${
          active ? 'border-indigo-600 bg-white shadow-2xs' : 'border-slate-300 bg-slate-50'
        }`}
      >
        <div className="flex items-center gap-0.5">
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
          <div className="h-0.5 w-3 bg-slate-400 rounded-[1px]" />
        </div>
        <div className="h-2 w-full bg-slate-100 rounded-[2px] border border-slate-200/80" />
      </div>
    );
  }
  return (
    <div
      className={`w-6 h-6 rounded-md border p-0.5 flex flex-col items-center justify-between shrink-0 transition-colors ${
        active ? 'border-indigo-600 bg-white shadow-2xs' : 'border-slate-300 bg-stone-50'
      }`}
    >
      <div className="h-1 w-3 bg-stone-700 rounded-[1px] mt-0.5" />
      <div className="h-0.5 w-4 bg-stone-400 rounded-[1px]" />
      <div className="h-1.5 w-full bg-stone-100 rounded-[2px] border border-stone-200" />
    </div>
  );
}

function CvStudioContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Tab State: sync with URL query param ?tab=cv / ?tab=portfolio
  const rawTab = searchParams.get('tab');
  const activeTab: 'cv' | 'portfolio' = rawTab === 'portfolio' ? 'portfolio' : 'cv';

  const handleTabChange = (newTab: 'cv' | 'portfolio') => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', newTab);
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const { isAuthenticated } = useAuthStore();
  const { data: student } = useCurrentStudent();
  const {
    profile,
    isLoading: isProfileLoading,
    refetch: refetchProfile,
    updateCvPreferenceMutation,
    deleteUploadedCvMutation,
    clearProfileCvMutation,
  } = useProfile();

  const {
    cvPreview,
    isCvLoading,
    portfolioSettings,
    isSettingsLoading,
    cvThemes,
    portfolioThemes,
    updateSettingsMutation,
    selectThemeMutation,
    triggerPdfDownload,
    isDownloadingPdf,
    downloadError,
  } = useCvStudio();

  // Mounting state to prevent SSR hydration mismatch
  const [mounted, setMounted] = useState<boolean>(false);

  // Local state for CV panel
  const [zoomLevel, setZoomLevel] = useState<number>(90);
  const [showRawHtml, setShowRawHtml] = useState<boolean>(false);
  const [selectedCvThemeName, setSelectedCvThemeName] = useState<string>('Minimal');

  // Local state for Portfolio panel
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [selectedPortfolioThemeName, setSelectedPortfolioThemeName] = useState<string>('Modern');

  // UI state for clipboard & publish prompt
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [isPortfolioSettingsOpen, setIsPortfolioSettingsOpen] = useState<boolean>(false);
  const [isCvUploadOpen, setIsCvUploadOpen] = useState<boolean>(false);
  const [isDeleteCvModalOpen, setIsDeleteCvModalOpen] = useState<boolean>(false);
  const [deleteTarget, setDeleteTarget] = useState<'profile' | 'uploaded' | 'both'>('profile');
  const [isSlugModalOpen, setIsSlugModalOpen] = useState<boolean>(false);
  const [slugInput, setSlugInput] = useState<string>('');
  const [slugError, setSlugError] = useState<string | null>(null);

  // Derive current slug and published status
  const currentSlug = portfolioSettings?.slug || portfolioSettings?.portfolioSlug || '';
  const isPublished = Boolean(portfolioSettings?.isPortfolioPublished);
  const portfolioDisplayUrl = currentSlug
    ? `pursue.app/portfolio/${currentSlug}`
    : 'pursue.app/portfolio/your-slug';

  // Format student public data for PublicPortfolioView
  const publicData: PublicPortfolioData = useMemo(() => {
    return {
      id: student?.id || 'demo-student',
      name: student?.name || 'Academic Researcher',
      email: student?.email || 'scholar@university.edu',
      portfolioSlug: currentSlug,
      isPortfolioPublished: isPublished,
      selectedPortfolioTheme: {
        id: 'selected',
        name: selectedPortfolioThemeName,
        type: 'portfolio',
      },
      profile: profile || null,
    };
  }, [student, profile, currentSlug, isPublished, selectedPortfolioThemeName]);

  // Sanitize and adapt CV HTML for pixel-perfect preview without iframe scrollbars
  const cleanCvHtml = useMemo(() => {
    if (!cvPreview) return '';
    const resetStyles = `
      <style>
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          width: 100% !important;
          max-width: 100% !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        *, *::before, *::after {
          box-sizing: border-box !important;
        }
        .cv-layout {
          width: 100% !important;
          max-width: 100% !important;
          min-height: 297mm !important;
          margin: 0 !important;
          box-sizing: border-box !important;
        }
        ::-webkit-scrollbar {
          width: 0px !important;
          height: 0px !important;
          display: none !important;
        }
      </style>
    `;
    if (cvPreview.includes('</head>')) {
      return cvPreview.replace('</head>', `${resetStyles}</head>`);
    }
    return resetStyles + cvPreview;
  }, [cvPreview]);

  // Handle Copy Link
  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    const fullUrl = `${window.location.origin}/portfolio/${currentSlug || ''}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2200);
  };

  // Handle CV Theme Change
  const handleSelectCvTheme = async (themeName: string) => {
    setSelectedCvThemeName(themeName);
    const themeObj = cvThemes.find(
      (t) => t.name.toLowerCase() === themeName.toLowerCase()
    );
    if (themeObj) {
      await selectThemeMutation.mutateAsync({
        themeId: themeObj.id,
        type: 'cv',
      });
    }
  };

  // Handle Portfolio Theme Change
  const handleSelectPortfolioTheme = async (themeName: string) => {
    setSelectedPortfolioThemeName(themeName);
    const themeObj = portfolioThemes.find(
      (t) => t.name.toLowerCase() === themeName.toLowerCase()
    );
    if (themeObj) {
      await selectThemeMutation.mutateAsync({
        themeId: themeObj.id,
        type: 'portfolio',
      });
    }
  };

  // Handle Publish / Unpublish Toggle
  const handleTogglePublish = async () => {
    // If not published yet and no slug exists, prompt user for slug first
    if (!isPublished && !currentSlug) {
      const defaultSlug =
        student?.name
          ?.toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || '';
      setSlugInput(defaultSlug);
      setIsSlugModalOpen(true);
      return;
    }

    try {
      await updateSettingsMutation.mutateAsync({
        isPortfolioPublished: !isPublished,
      });
    } catch (err: unknown) {
      console.error('Failed to toggle publication:', err);
    }
  };

  // Toggle drawers mutually exclusively
  const handleToggleCvUpload = () => {
    setIsCvUploadOpen((prev) => {
      if (!prev) setIsPortfolioSettingsOpen(false);
      return !prev;
    });
  };

  const handleTogglePortfolioSettings = () => {
    setIsPortfolioSettingsOpen((prev) => {
      if (!prev) setIsCvUploadOpen(false);
      return !prev;
    });
  };

  // Handle CV Preference Toggle (uploaded vs generated)
  const handleToggleCvPreference = async (checked: boolean) => {
    if (checked && !profile?.uploadedCvUrl) {
      toast.error('Please upload a CV PDF first before enabling this option.');
      setIsCvUploadOpen(true);
      setIsPortfolioSettingsOpen(false);
      return;
    }
    try {
      await updateCvPreferenceMutation.mutateAsync(checked);
      toast.success(
        checked
          ? 'Active CV switched to your uploaded PDF'
          : 'Active CV switched to platform-generated CV'
      );
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to update CV preference');
    }
  };

  // Handle CV Download (streams uploaded or generates via puppeteer)
  const handleDownloadCv = () => {
    if (profile?.useUploadedCv && profile?.uploadedCvUrl) {
      window.open(profile.uploadedCvUrl, '_blank');
      return;
    }
    triggerPdfDownload(`${student?.name || 'scholar'}-cv.pdf`);
  };

  // Confirm Slug and Publish
  const handleConfirmSlugAndPublish = async () => {
    setSlugError(null);
    const cleanSlug = slugInput
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    if (!cleanSlug) {
      setSlugError('Please enter a valid slug (letters, numbers, hyphens)');
      return;
    }

    try {
      await updateSettingsMutation.mutateAsync({
        slug: cleanSlug,
        isPortfolioPublished: true,
      });
      setIsSlugModalOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Slug already taken or invalid';
      setSlugError(msg);
    }
  };

  // Handle Delete / Reset CV (Profile CV, Uploaded CV, or Both)
  const handleConfirmDeleteCv = async () => {
    try {
      if (deleteTarget === 'uploaded') {
        await deleteUploadedCvMutation.mutateAsync();
        toast.success('Uploaded CV PDF has been removed.');
      } else if (deleteTarget === 'profile') {
        await clearProfileCvMutation.mutateAsync(false);
        toast.success('Profile CV data (education, experience, projects, skills) has been cleared.');
      } else if (deleteTarget === 'both') {
        await clearProfileCvMutation.mutateAsync(true);
        toast.success('All CV data (profile details and uploaded PDF) has been deleted.');
      }
      setIsDeleteCvModalOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete CV';
      toast.error(msg);
    }
  };

  // Prevent SSR hydration mismatch and check auth on client
  useEffect(() => {
    setMounted(true);
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
          <span className="text-xs text-slate-500 font-semibold">Loading CV &amp; Portfolio Studio...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col">
      {/* ─── 1. TOP ACTION BAR (Unified Single-Line Layout, Never Wraps) ── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-6 lg:px-8 py-2.5 shadow-xs">
        <div className="max-w-[1720px] mx-auto flex items-center justify-between gap-3">
          {/* Left: Back to Dashboard, Title, and Status */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Dashboard Button */}
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-medium transition-all shrink-0 whitespace-nowrap shadow-xs"
              title="Return to Student Dashboard"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
              <span>Dashboard</span>
            </Link>

            <div className="h-4 w-px bg-slate-200 shrink-0" />

            <div className="flex items-center gap-2 shrink-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-xs shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <h1 className="text-sm font-bold text-slate-900 tracking-tight whitespace-nowrap">
                CV &amp; Portfolio Studio
              </h1>
            </div>

            {/* Live / Draft Status Pill */}
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 whitespace-nowrap transition-colors ${
                isPublished
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 shadow-2xs'
                  : 'bg-amber-50 text-amber-700 border-amber-200/80 shadow-2xs'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isPublished ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              <span>{isPublished ? 'LIVE' : 'DRAFT'}</span>
            </span>
          </div>

          {/* Right: Grouped Actions with Visual Dividers */}
          <div className="flex items-center gap-2 shrink-0">
            {/* GROUP 1: CV Controls (Theme/Upload/Download) */}
            <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200/90 shrink-0">
              {/* Toggle: Use uploaded CV instead of generated CV */}
              <div
                className={`flex items-center gap-2 px-2.5 h-8 rounded-lg transition-all select-none shrink-0 border ${
                  profile?.useUploadedCv
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <FileText
                  className={`w-3.5 h-3.5 shrink-0 ${
                    profile?.useUploadedCv ? 'text-emerald-600' : 'text-slate-400'
                  }`}
                />
                <span className="text-xs font-medium whitespace-nowrap hidden xl:inline">
                  Use Uploaded CV
                </span>
                <span className="text-xs font-medium whitespace-nowrap xl:hidden">
                  Uploaded
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(profile?.useUploadedCv)}
                  disabled={updateCvPreferenceMutation.isPending || !profile?.uploadedCvUrl}
                  onClick={() => handleToggleCvPreference(!profile?.useUploadedCv)}
                  title={
                    profile?.uploadedCvUrl
                      ? 'Toggle between generated CV and your uploaded PDF'
                      : 'Upload a CV PDF first to enable this toggle'
                  }
                  className={`relative inline-flex h-4 w-7 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:cursor-not-allowed disabled:opacity-40 ${
                    profile?.useUploadedCv ? 'bg-emerald-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-3 w-3 transform rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                      profile?.useUploadedCv ? 'translate-x-3' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Upload / Manage CV Button */}
              <button
                type="button"
                onClick={handleToggleCvUpload}
                className={`inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                  isCvUploadOpen
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>{profile?.uploadedCvUrl ? 'Manage CV' : 'Upload CV'}</span>
              </button>

              {/* Delete CV Button (Always visible to delete either Profile CV or Uploaded CV) */}
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(profile?.uploadedCvUrl && profile?.useUploadedCv ? 'uploaded' : 'profile');
                  setIsDeleteCvModalOpen(true);
                }}
                disabled={deleteUploadedCvMutation.isPending || clearProfileCvMutation.isPending}
                className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all border text-rose-600 bg-white border-rose-200 hover:bg-rose-50 hover:border-rose-300 shadow-xs"
                title="Delete or reset CV data"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                <span>Delete CV</span>
              </button>

              {/* Download CV (PDF) */}
              <button
                type="button"
                onClick={handleDownloadCv}
                disabled={isDownloadingPdf || isCvLoading}
                className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 text-slate-800 text-xs font-medium whitespace-nowrap shrink-0 transition-all disabled:opacity-50"
              >
                {isDownloadingPdf ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                ) : (
                  <Download className="w-3.5 h-3.5 text-indigo-600" />
                )}
                <span>
                  {isDownloadingPdf
                    ? 'Generating...'
                    : profile?.useUploadedCv && profile?.uploadedCvUrl
                    ? 'Download PDF'
                    : 'Download CV'}
                </span>
              </button>
            </div>

            {/* Divider between CV and Portfolio groups */}
            <div className="hidden md:block h-5 w-px bg-slate-200 shrink-0" />

            {/* GROUP 2: Settings & Edit Profile */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Settings Toggle */}
              <button
                type="button"
                onClick={handleTogglePortfolioSettings}
                className={`inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                  isPortfolioSettingsOpen
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
                title="Manage Portfolio Settings"
              >
                <Settings2 className="w-3.5 h-3.5 text-indigo-600" />
                <span>Settings</span>
                {isPortfolioSettingsOpen ? (
                  <ChevronUp className="w-3 h-3 text-slate-400" />
                ) : (
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                )}
              </button>

              {/* Edit Profile Data */}
              <Link
                href="/profile-builder"
                className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium whitespace-nowrap shrink-0 transition-all"
                title="Edit full profile details in Profile Builder"
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">Edit Profile</span>
              </Link>
            </div>

            {/* Divider before Primary CTA */}
            <div className="hidden sm:block h-5 w-px bg-slate-200 shrink-0" />

            {/* GROUP 3: Primary Publish Portfolio CTA (Fixed sizing, no cutoff) */}
            <button
              type="button"
              onClick={handleTogglePublish}
              disabled={updateSettingsMutation.isPending || isSettingsLoading}
              className={`inline-flex items-center gap-1.5 px-3.5 h-8 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all shadow-xs active:scale-[0.98] ${
                isPublished
                  ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/10'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'
              } disabled:opacity-50`}
            >
              {updateSettingsMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Globe className="w-3.5 h-3.5" />
              )}
              <span>{isPublished ? 'Unpublish' : 'Publish Portfolio'}</span>
            </button>
          </div>
        </div>

        {downloadError && (
          <div className="max-w-[1720px] mx-auto mt-2.5 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{downloadError}</span>
          </div>
        )}
      </header>

      {/* ─── 2. TAB SWITCHER ROW (Responsive Rounded Pill Group) ────────────── */}
      <nav aria-label="Studio View Switcher" className="bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-[1720px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Pill Switcher */}
          <div className="inline-flex items-center p-1 rounded-2xl bg-slate-100 border border-slate-200/90 shadow-2xs self-start">
            <button
              type="button"
              onClick={() => handleTabChange('cv')}
              className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                activeTab === 'cv'
                  ? 'bg-white text-indigo-700 font-bold shadow-sm shadow-slate-900/10'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <FileText className={`w-4 h-4 ${activeTab === 'cv' ? 'text-indigo-600' : 'text-slate-400'}`} />
              <span>CV Preview</span>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                  activeTab === 'cv'
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/70'
                    : 'bg-slate-200/60 text-slate-600'
                }`}
              >
                A4 Formal
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('portfolio')}
              className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                activeTab === 'portfolio'
                  ? 'bg-white text-indigo-700 font-bold shadow-sm shadow-slate-900/10'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Globe className={`w-4 h-4 ${activeTab === 'portfolio' ? 'text-indigo-600' : 'text-slate-400'}`} />
              <span>Portfolio Preview</span>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                  activeTab === 'portfolio'
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/70'
                    : 'bg-slate-200/60 text-slate-600'
                }`}
              >
                Web Ready
              </span>
            </button>
          </div>

          {/* Context Explainer / Helper Info */}
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 font-medium">
            {activeTab === 'cv' ? (
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                <span>Full-width A4 printable layout &bull; TeX Live typesetting &bull; 100% ATS-compliant</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Full-width live webpage preview &bull; Responsive desktop &amp; mobile &bull; Custom domain ready</span>
              </span>
            )}
          </div>
        </div>
      </nav>

      {/* ─── 3. SHARED DRAWERS (CV Upload & Portfolio Settings) ─────────────── */}
      {isCvUploadOpen && (
        <div className="max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 animate-in fade-in slide-in-from-top-2 duration-150">
          <CvUploadCard
            profile={profile}
            onProfileUpdated={() => refetchProfile()}
            onClose={() => setIsCvUploadOpen(false)}
          />
        </div>
      )}

      {isPortfolioSettingsOpen && (
        <div className="max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 animate-in fade-in slide-in-from-top-2 duration-150">
          <PortfolioSettingsCard
            suggestedName={student?.name}
            onClose={() => setIsPortfolioSettingsOpen(false)}
          />
        </div>
      )}

      {/* ─── 4. FULL-WIDTH SINGLE PANEL BODY (Switchable via Tabs) ───────────── */}
      <main className="flex-1 max-w-[1720px] w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col">
        {/* ═══ TAB 1: FORMAL ACADEMIC CV (Full-Width) ════════════════════════ */}
        {activeTab === 'cv' && (
          <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col min-h-[780px] animate-in fade-in duration-200">
            {/* CV Header Controls Bar */}
            <div className="px-5 py-3.5 border-b border-slate-200/80 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Formal Academic CV
                </h2>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-200/70 text-slate-600">
                  A4 Printable (210 &times; 297 mm)
                </span>
              </div>

              {/* Controls: Miniature Theme Swatches, Zoom, Raw HTML */}
              <div className="flex flex-wrap items-center gap-3">
                {/* Theme Selector with Miniature Visual Swatches */}
                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
                  <span className="text-[11px] font-semibold text-slate-400 px-1 hidden sm:inline">
                    Theme:
                  </span>
                  {(['Minimal', 'Academic', 'Modern', 'Compact'] as const).map((t) => {
                    const isActive = selectedCvThemeName.toLowerCase() === t.toLowerCase();
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleSelectCvTheme(t)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all duration-150 ${
                          isActive
                            ? 'bg-white text-indigo-700 shadow-2xs font-bold ring-1 ring-indigo-500/20'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                        }`}
                        title={`Select ${t} CV Theme`}
                      >
                        <CvThemeSwatch theme={t} active={isActive} />
                        <span>{t}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Zoom Controls */}
                <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-700 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.max(50, z - 10))}
                    className="p-1 hover:text-indigo-600 rounded transition-colors"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-[11px] w-10 text-center font-bold text-slate-800">
                    {zoomLevel}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.min(130, z + 10))}
                    className="p-1 hover:text-indigo-600 rounded transition-colors"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomLevel(90)}
                    className="p-1 hover:text-indigo-600 rounded transition-colors border-l border-slate-200 pl-1.5 ml-0.5"
                    title="Reset Zoom to 90%"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-slate-400 hover:text-indigo-600" />
                  </button>
                </div>

                {/* Raw HTML / Preview Toggle */}
                <button
                  type="button"
                  onClick={() => setShowRawHtml((v) => !v)}
                  className={`p-2 rounded-xl border transition-all shadow-xs ${
                    showRawHtml
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                      : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
                  }`}
                  title={showRawHtml ? 'Switch to Rendered CV Preview' : 'View Raw HTML Output'}
                >
                  {showRawHtml ? <Eye className="w-4 h-4" /> : <Code className="w-4 h-4" />}
                </button>

                {/* Reset / Delete CV Data Button */}
                <button
                  type="button"
                  onClick={() => {
                    setDeleteTarget(profile?.uploadedCvUrl && profile?.useUploadedCv ? 'uploaded' : 'profile');
                    setIsDeleteCvModalOpen(true);
                  }}
                  className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-all shadow-xs"
                  title="Delete or Reset CV Data"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* CV Canvas Container */}
            <div className="flex-1 bg-slate-100/80 p-6 sm:p-10 overflow-auto flex flex-col items-center justify-start min-h-[700px]">
              {profile?.useUploadedCv && profile?.uploadedCvUrl && (
                <div className="mb-4 w-full max-w-[210mm] flex items-center justify-between gap-3 px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 shadow-2xs">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      Viewing your <strong>uploaded PDF CV</strong>. Toggle &quot;Use Uploaded CV&quot; off to preview the generated ATS template.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDeleteCvModalOpen(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-600 bg-white border border-rose-200 hover:bg-rose-50 transition-colors shrink-0 shadow-2xs"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                    <span>Delete CV</span>
                  </button>
                </div>
              )}

              {isCvLoading ? (
                <div className="m-auto flex flex-col items-center gap-3 text-slate-500 py-24">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                  <p className="text-xs font-semibold text-slate-600">
                    Typesetting LaTeX-grade academic curriculum vitae...
                  </p>
                </div>
              ) : showRawHtml ? (
                <div className="w-full max-w-4xl h-[700px] bg-slate-900 text-slate-200 p-5 rounded-2xl font-mono text-xs overflow-auto border border-slate-800 shadow-xl">
                  <pre>{cvPreview}</pre>
                </div>
              ) : (
                /* Paper Mockup with Realistic Elevation & Border Radius */
                <div
                  style={{
                    transform: `scale(${zoomLevel / 100})`,
                    transformOrigin: 'top center',
                    transition: 'transform 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                  className="w-[210mm] min-h-[297mm] bg-white rounded-lg shadow-2xl shadow-slate-900/15 border border-slate-300/80 ring-1 ring-black/5 overflow-hidden my-3 shrink-0"
                >
                  {profile?.useUploadedCv && profile?.uploadedCvUrl ? (
                    <iframe
                      title="Uploaded CV PDF Preview"
                      src={profile.uploadedCvUrl}
                      className="w-full h-[297mm] border-0 block"
                    />
                  ) : (
                    <iframe
                      title="Formal Academic CV Preview"
                      srcDoc={cleanCvHtml}
                      className="w-full h-[297mm] border-0 block overflow-hidden"
                      sandbox="allow-same-origin allow-scripts"
                    />
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ═══ TAB 2: SCHOLARLY WEB PORTFOLIO (Full-Width) ═══════════════════ */}
        {activeTab === 'portfolio' && (
          <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col min-h-[780px] animate-in fade-in duration-200">
            {/* Portfolio Header Controls Bar */}
            <div className="px-5 py-3.5 border-b border-slate-200/80 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-indigo-600" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Scholarly Web Portfolio
                </h2>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-200/70 text-slate-600">
                  Responsive Web Page
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Portfolio Themes Toggle with Mini Swatches */}
                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
                  <span className="text-[11px] font-semibold text-slate-400 px-1 hidden sm:inline">
                    Theme:
                  </span>
                  {(['Modern', 'Classic'] as const).map((t) => {
                    const isActive = selectedPortfolioThemeName.toLowerCase() === t.toLowerCase();
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleSelectPortfolioTheme(t)}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all duration-150 ${
                          isActive
                            ? 'bg-white text-indigo-700 shadow-2xs font-bold ring-1 ring-indigo-500/20'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                        }`}
                        title={`Select ${t} Portfolio Theme`}
                      >
                        <PortfolioThemeSwatch theme={t} active={isActive} />
                        <span>{t}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Viewport Switcher (Desktop vs Mobile) */}
                <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 text-slate-600 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setViewportMode('desktop')}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      viewportMode === 'desktop'
                        ? 'bg-indigo-50 text-indigo-700 font-bold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Desktop Preview Viewport"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewportMode('mobile')}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      viewportMode === 'mobile'
                        ? 'bg-indigo-50 text-indigo-700 font-bold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Mobile Preview Viewport"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Mobile</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Realistic Floating Browser Chrome Mockup Container */}
            <div className="flex-1 bg-slate-100/80 p-6 sm:p-8 overflow-auto flex flex-col items-center">
              <div
                className={`w-full transition-all duration-300 flex flex-col rounded-2xl border border-slate-300/80 bg-white shadow-2xl shadow-slate-900/10 overflow-hidden ${
                  viewportMode === 'mobile'
                    ? 'max-w-[420px] min-h-[640px]'
                    : 'max-w-6xl min-h-[640px]'
                }`}
              >
                {/* Browser Address Bar Chrome */}
                <div className="px-4 py-2.5 bg-slate-100/90 border-b border-slate-200/90 flex items-center gap-3 shrink-0">
                  {/* macOS-style 3 Dot Window Controls */}
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-rose-500 shadow-inner" />
                    <span className="w-3 h-3 rounded-full bg-amber-400 shadow-inner" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-inner" />
                  </div>

                  {/* URL Address Bar */}
                  <div className="flex-1 bg-white border border-slate-200/90 rounded-xl px-3 py-1 text-xs font-mono text-slate-600 flex items-center justify-between shadow-2xs">
                    <div className="flex items-center gap-1.5 truncate">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">https://{portfolioDisplayUrl}</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
                        title="Copy URL"
                      >
                        {copiedUrl ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                      {currentSlug && isPublished && (
                        <Link
                          href={`/portfolio/${currentSlug}`}
                          target="_blank"
                          className="p-1 text-slate-400 hover:text-indigo-600 rounded transition-colors"
                          title="Open live portfolio"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                {/* Embedded Public Portfolio View */}
                <div className="flex-1 overflow-auto max-h-[calc(100vh-250px)]">
                  {isProfileLoading ? (
                    <div className="py-28 flex flex-col items-center justify-center gap-3 text-slate-500">
                      <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                      <p className="text-xs font-semibold text-slate-600">
                        Loading portfolio content...
                      </p>
                    </div>
                  ) : (
                    <PublicPortfolioView
                      data={publicData}
                      activeTheme={selectedPortfolioThemeName}
                    />
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* ─── 5. BOTTOM STATUS BAR ───────────────────────────────────────────── */}
      <footer className="bg-white border-t border-slate-200/80 px-4 sm:px-6 lg:px-8 py-2.5 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-slate-700 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Profile Sync: Active</span>
          </span>
          <span className="text-slate-300">&bull;</span>
          <span>100% ATS-compliant PDF formatting</span>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
          <span>LaTeX Engine: TeX Live 2024</span>
          <span>&bull;</span>
          <span>Dual Rendering Pipeline</span>
        </div>
      </footer>

      {/* ─── 6. SLUG CONFIRMATION MODAL ─────────────────────────────────────── */}
      {isSlugModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Choose Your Public Portfolio Slug
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Your scholarly portfolio will be hosted publicly at this personalized URL.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSlugModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {slugError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{slugError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Portfolio URL Handle
              </label>
              <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs focus-within:border-indigo-600 focus-within:ring-2 focus-within:ring-indigo-600/20">
                <span className="text-slate-400 font-mono">pursue.app/portfolio/</span>
                <input
                  type="text"
                  value={slugInput}
                  onChange={(e) => setSlugInput(e.target.value.toLowerCase())}
                  placeholder="john-doe"
                  className="flex-1 bg-transparent font-semibold font-mono text-slate-900 focus:outline-none ml-1"
                />
              </div>
              <p className="text-[11px] text-slate-400">
                Use lowercase letters, numbers, and dashes. You can change this later.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsSlugModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSlugAndPublish}
                disabled={updateSettingsMutation.isPending}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all"
              >
                {updateSettingsMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Globe className="w-3.5 h-3.5" />
                )}
                <span>Confirm &amp; Publish</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── DELETE / RESET CV MODAL ─── */}
      {isDeleteCvModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Delete or Reset CV</h3>
                  <p className="text-xs text-slate-500">Choose which CV data you want to delete or reset.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDeleteCvModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Options List */}
            <div className="space-y-2.5">
              {/* Option 1: Profile CV Data */}
              <div
                onClick={() => setDeleteTarget('profile')}
                className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                  deleteTarget === 'profile'
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-xs ring-1 ring-indigo-600/30'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                <div
                  className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                    deleteTarget === 'profile'
                      ? 'border-indigo-600 bg-white ring-2 ring-indigo-600/20'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {deleteTarget === 'profile' && (
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      Clear Profile CV Data
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                      Academic CV
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                    Deletes all academic CV entries (Education, Work Experience, Projects, Publications, Skills &amp; Bio). Resets your generated CV back to a blank template.
                  </p>
                </div>
              </div>

              {/* Option 2: Uploaded PDF File */}
              <div
                onClick={() => {
                  if (profile?.uploadedCvUrl) setDeleteTarget('uploaded');
                }}
                className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all ${
                  !profile?.uploadedCvUrl
                    ? 'opacity-50 border-slate-200 bg-slate-50/50 cursor-not-allowed'
                    : deleteTarget === 'uploaded'
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-xs ring-1 ring-indigo-600/30 cursor-pointer'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 cursor-pointer'
                }`}
              >
                <div
                  className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                    deleteTarget === 'uploaded'
                      ? 'border-indigo-600 bg-white ring-2 ring-indigo-600/20'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {deleteTarget === 'uploaded' && (
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      Delete Uploaded PDF CV
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        profile?.uploadedCvUrl
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {profile?.uploadedCvUrl ? 'PDF Uploaded' : 'No PDF'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                    Permanently deletes your uploaded PDF file from cloud storage and reverts your default CV view to the generated format.
                  </p>
                </div>
              </div>

              {/* Option 3: Complete Reset (Both) */}
              <div
                onClick={() => setDeleteTarget('both')}
                className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                  deleteTarget === 'both'
                    ? 'border-rose-600 bg-rose-50/40 shadow-xs ring-1 ring-rose-600/30'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                <div
                  className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                    deleteTarget === 'both'
                      ? 'border-rose-600 bg-white ring-2 ring-rose-600/20'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {deleteTarget === 'both' && (
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-rose-900">
                      Complete Reset (Both)
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                      Full Wipe
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                    Clears all profile CV sections and permanently deletes any uploaded CV PDF file.
                  </p>
                </div>
              </div>
            </div>

            {/* Warning text */}
            <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>
                {deleteTarget === 'profile' && 'This will remove all education, experience, projects, and skills from your profile CV.'}
                {deleteTarget === 'uploaded' && 'This will delete your uploaded PDF file from cloud storage.'}
                {deleteTarget === 'both' && 'This will completely wipe your CV data and delete your uploaded PDF.'}
              </span>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteCvModalOpen(false)}
                disabled={deleteUploadedCvMutation.isPending || clearProfileCvMutation.isPending}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteCv}
                disabled={deleteUploadedCvMutation.isPending || clearProfileCvMutation.isPending}
                className="inline-flex items-center gap-1.5 px-4.5 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-all disabled:opacity-50"
              >
                {deleteUploadedCvMutation.isPending || clearProfileCvMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>
                  {deleteUploadedCvMutation.isPending || clearProfileCvMutation.isPending
                    ? 'Deleting...'
                    : deleteTarget === 'profile'
                    ? 'Clear Profile CV'
                    : deleteTarget === 'uploaded'
                    ? 'Delete Uploaded PDF'
                    : 'Reset Everything'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CvStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
            <span className="text-xs text-slate-500 font-semibold">Loading CV &amp; Portfolio Studio...</span>
          </div>
        </div>
      }
    >
      <CvStudioContent />
    </Suspense>
  );
}
