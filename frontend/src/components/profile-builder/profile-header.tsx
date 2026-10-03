'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cloud, Sparkles, ChevronRight } from 'lucide-react';

interface ProfileHeaderProps {
  lastSavedAt: Date | null;
}

export function ProfileHeader({ lastSavedAt }: ProfileHeaderProps) {
  const [timeAgoText, setTimeAgoText] = useState<string>('just now');

  useEffect(() => {
    function updateText() {
      if (!lastSavedAt) {
        setTimeAgoText('ready');
        return;
      }
      const seconds = Math.floor((Date.now() - lastSavedAt.getTime()) / 1000);
      if (seconds < 3) {
        setTimeAgoText('just now');
      } else if (seconds < 60) {
        setTimeAgoText(`${seconds}s ago`);
      } else {
        const mins = Math.floor(seconds / 60);
        setTimeAgoText(`${mins}m ago`);
      }
    }

    updateText();
    const interval = setInterval(updateText, 1000);
    return () => clearInterval(interval);
  }, [lastSavedAt]);

  return (
    <header className="w-full pb-5">
      {/* Breadcrumb & Cloud Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Link href="/dashboard" className="hover:text-indigo-600 transition-colors">
            Student Workspace
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-500">Profile &amp; CV Studio</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-indigo-600 font-semibold">Profile Wizard</span>
        </nav>

        {/* Autosave pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200/90 text-xs font-medium text-slate-600 shadow-sm self-start sm:self-auto">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <Cloud className="w-3.5 h-3.5 text-slate-400" />
          <span>
            All changes autosaved to cloud{' '}
            <span className="text-slate-800 font-semibold">({timeAgoText})</span>
          </span>
        </div>
      </div>

      {/* Main Title and Badge */}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Academic Profile Builder
        </h1>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/70 shadow-2xs">
          <Sparkles className="w-3 h-3 text-indigo-600" />
          LaTeX Engine v3.2 Ready
        </span>
      </div>

      {/* Subtitle */}
      <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
        Build your verified researcher dossier to power both your formal LaTeX-grade CV and scholarly web portfolio.
      </p>
    </header>
  );
}
