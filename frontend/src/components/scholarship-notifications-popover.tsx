'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Bell,
  RotateCw,
  ExternalLink,
  X,
  GraduationCap,
  Sparkles,
  Compass,
  Globe,
  Calendar,
  Clock,
  SlidersHorizontal,
  Check,
} from 'lucide-react';
import {
  useScholarships,
  useScholarshipPreferences,
  useSetScholarshipPreferences,
  useRefreshScholarships,
  useMarkScholarshipRead,
  useDismissScholarship,
} from '@/hooks/use-scholarships';
import { useProfile } from '@/hooks/use-profile';
import { useDashboardData } from '@/hooks/use-dashboard';
import { cn } from '@/lib/utils';
import type { ScholarshipMatch } from '@/types/scholarship';

const DEGREE_OPTIONS = [
  { id: 'PhD', label: 'PhD / Doctorate' },
  { id: 'Masters', label: 'Masters (MS / MSc)' },
  { id: 'Master by Research', label: 'Master by Research' },
  { id: 'Bachelors', label: 'Bachelors (BS / BSc)' },
];

export function ScholarshipNotificationsPopover() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPrefModalOpen, setIsPrefModalOpen] = useState(false);
  const [selectedDegrees, setSelectedDegrees] = useState<string[]>([]);
  const [selectedScholarship, setSelectedScholarship] = useState<ScholarshipMatch | null>(null);

  const popoverRef = useRef<HTMLDivElement>(null);

  const { data: scholarships = [], isLoading } = useScholarships();
  const { data: preferences, isLoading: isPreferencesLoading } = useScholarshipPreferences();
  const setPreferencesMutation = useSetScholarshipPreferences();

  const { profile } = useProfile();
  const { data: dashboardData } = useDashboardData();

  const refreshMutation = useRefreshScholarships();
  const markReadMutation = useMarkScholarshipRead();
  const dismissMutation = useDismissScholarship();

  const followUpsCount = dashboardData?.outreachSummary?.followUpsDue || 0;
  const unreadScholarshipsCount = scholarships.filter((s) => !s.isRead).length;
  const totalBadgeCount = unreadScholarshipsCount + followUpsCount;

  const hasCompleteTargetProfile = Boolean(
    profile?.targetField?.trim() && profile?.targetCountry?.trim()
  );

  // Sync selected degrees when preferences load
  useEffect(() => {
    if (preferences?.degreeLevels && preferences.degreeLevels.length > 0) {
      setSelectedDegrees(preferences.degreeLevels);
    } else if (profile?.targetDegree) {
      setSelectedDegrees([profile.targetDegree]);
    }
  }, [preferences, profile?.targetDegree]);

  // Open preference modal automatically on first open if preferences not set yet
  useEffect(() => {
    if (isOpen && preferences && !preferences.preferencesSet && !isPreferencesLoading) {
      setIsPrefModalOpen(true);
    }
  }, [isOpen, preferences, isPreferencesLoading]);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setIsPrefModalOpen(false);
        setSelectedScholarship(null);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const extractDomain = (url: string) => {
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./i, '');
    } catch {
      return 'web';
    }
  };

  const handleRefresh = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!refreshMutation.isPending) {
      refreshMutation.mutate();
    }
  };

  const handleOpenDetails = (match: ScholarshipMatch) => {
    setSelectedScholarship(match);
    if (!match.isRead) {
      markReadMutation.mutate(match.id);
    }
  };

  const handleDismiss = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    dismissMutation.mutate(id);
    if (selectedScholarship?.id === id) {
      setSelectedScholarship(null);
    }
  };

  const toggleDegreeSelection = (degree: string) => {
    setSelectedDegrees((prev) =>
      prev.includes(degree) ? prev.filter((d) => d !== degree) : [...prev, degree]
    );
  };

  const handleSavePreferences = () => {
    if (selectedDegrees.length === 0) return;
    setPreferencesMutation.mutate(selectedDegrees, {
      onSuccess: () => {
        setIsPrefModalOpen(false);
        // Automatically trigger a refresh to search with new degree levels
        refreshMutation.mutate();
      },
    });
  };

  return (
    <div className="relative" ref={popoverRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          'relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer',
          isOpen && 'bg-slate-100 text-indigo-700'
        )}
        title={
          totalBadgeCount > 0
            ? `${totalBadgeCount} notifications (${unreadScholarshipsCount} scholarships, ${followUpsCount} follow-ups)`
            : 'Notifications'
        }
        aria-label="Scholarship Notifications"
      >
        <Bell className="w-4 h-4" />
        {totalBadgeCount > 0 && (
          <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center shadow-xs animate-pulse">
            {totalBadgeCount > 99 ? '99+' : totalBadgeCount}
          </span>
        )}
      </button>

      {/* Notifications Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200/90 shadow-2xl shadow-slate-900/15 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-slate-50 to-indigo-50/40 border-b border-slate-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-indigo-100/80 text-indigo-700">
                <GraduationCap className="w-4 h-4" />
              </span>
              <div>
                <h4 className="text-xs font-bold text-slate-900 leading-tight">
                  Scholarship Finder
                </h4>
                <p className="text-[10px] text-slate-500">
                  {unreadScholarshipsCount > 0
                    ? `${unreadScholarshipsCount} unread match${unreadScholarshipsCount === 1 ? '' : 'es'}`
                    : 'Personalized opportunities'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsPrefModalOpen(true)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold text-slate-600 hover:text-indigo-600 hover:bg-white border border-transparent hover:border-slate-200 transition-all cursor-pointer"
                title="Edit scholarship degree preferences"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>Degrees</span>
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshMutation.isPending}
                className={cn(
                  'p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-white border border-transparent hover:border-slate-200 transition-all cursor-pointer',
                  refreshMutation.isPending && 'opacity-60 cursor-not-allowed'
                )}
                title="Refresh scholarship matches"
              >
                <RotateCw
                  className={cn(
                    'w-3.5 h-3.5',
                    refreshMutation.isPending && 'animate-spin text-indigo-600'
                  )}
                />
              </button>
            </div>
          </div>

          {/* Outreach Follow-ups Banner if active */}
          {followUpsCount > 0 && (
            <Link
              href="/outreach-tracker"
              onClick={() => setIsOpen(false)}
              className="px-4 py-2.5 bg-rose-50 border-b border-rose-100 flex items-center justify-between gap-2 hover:bg-rose-100/60 transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0 animate-ping" />
                <p className="text-xs font-semibold text-rose-800 truncate">
                  {followUpsCount} outreach follow-up{followUpsCount === 1 ? '' : 's'} due
                </p>
              </div>
              <span className="text-[11px] font-bold text-rose-700 hover:underline shrink-0">
                View Tracker &rarr;
              </span>
            </Link>
          )}

          {/* Matches List or Empty State */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
            {isLoading ? (
              <div className="py-10 text-center text-slate-400 text-xs">
                <RotateCw className="w-5 h-5 mx-auto animate-spin mb-2 text-indigo-500" />
                Searching for scholarships...
              </div>
            ) : scholarships.length > 0 ? (
              scholarships.map((match) => {
                const domain = extractDomain(match.sourceUrl);
                const displaySummary = match.aiSummary || match.description;
                const degreeTag = match.scholarshipDegreeLevel || match.degree;

                return (
                  <div
                    key={match.id}
                    onClick={() => handleOpenDetails(match)}
                    className={cn(
                      'p-3.5 transition-colors relative group cursor-pointer text-left',
                      match.isRead
                        ? 'bg-white hover:bg-slate-50/80 opacity-85 hover:opacity-100'
                        : 'bg-indigo-50/40 hover:bg-indigo-50/70'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 flex-1 min-w-0">
                        {/* Unread indicator dot */}
                        {!match.isRead ? (
                          <span
                            className="w-2 h-2 rounded-full bg-indigo-600 shrink-0 mt-1.5 shadow-xs"
                            title="Unread"
                          />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-transparent shrink-0 mt-1.5" />
                        )}

                        <div className="min-w-0 flex-1">
                          <h5
                            className={cn(
                              'text-xs leading-snug break-words',
                              match.isRead
                                ? 'font-semibold text-slate-700'
                                : 'font-bold text-slate-900'
                            )}
                          >
                            {match.title}
                          </h5>

                          <p className="text-[11px] text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                            {displaySummary}
                          </p>

                          {/* Deadline Highlight if present */}
                          {match.deadline && (
                            <div className="flex items-center gap-1 mt-1.5 text-[10px] font-semibold text-amber-700 bg-amber-50/80 px-2 py-0.5 rounded-md border border-amber-200/50 w-fit">
                              <Clock className="w-3 h-3 text-amber-600 shrink-0" />
                              <span>Deadline: {match.deadline}</span>
                            </div>
                          )}

                          {/* Domain and metadata tags */}
                          <div className="flex items-center gap-2 mt-2 flex-wrap text-[10px] text-slate-400">
                            <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                              <Globe className="w-3 h-3 text-slate-400" />
                              {domain}
                            </span>
                            {degreeTag && (
                              <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                                {degreeTag}
                              </span>
                            )}
                            {match.country && (
                              <span className="px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-medium">
                                {match.country}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Item Actions */}
                      <div className="flex items-center gap-1 shrink-0 pt-0.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDetails(match);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-100/60 transition-colors cursor-pointer"
                          title="View scholarship details"
                        >
                          View
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleDismiss(e, match.id)}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
                          title="Dismiss this scholarship"
                          aria-label="Dismiss"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              /* Empty State */
              <div className="py-8 px-6 text-center">
                {hasCompleteTargetProfile ? (
                  <div>
                    <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <h5 className="text-xs font-bold text-slate-800 mb-1">
                      No new scholarships yet
                    </h5>
                    <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                      We&apos;ll automatically search the web daily and notify you when we find matches for your profile.
                    </p>
                    <button
                      type="button"
                      onClick={handleRefresh}
                      disabled={refreshMutation.isPending}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <RotateCw
                        className={cn(
                          'w-3 h-3',
                          refreshMutation.isPending && 'animate-spin'
                        )}
                      />
                      <span>Check now</span>
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-3">
                      <Compass className="w-5 h-5" />
                    </div>
                    <h5 className="text-xs font-bold text-slate-800 mb-1">
                      Complete your target criteria
                    </h5>
                    <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                      Set your target field and country in the Outreach Wizard to get scholarship matches.
                    </p>
                    <Link
                      href="/outreach-wizard"
                      onClick={() => setIsOpen(false)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold shadow-xs hover:from-indigo-500 hover:to-violet-500 transition-all"
                    >
                      <span>Open Outreach Wizard</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Note */}
          <div className="px-4 py-2 bg-slate-50/80 border-t border-slate-100 text-[10px] text-slate-400 text-center flex items-center justify-between">
            <span>Automated discovery matching your preferences</span>
            <button
              type="button"
              onClick={() => setIsPrefModalOpen(true)}
              className="text-indigo-600 hover:underline font-semibold cursor-pointer"
            >
              Edit preferences
            </button>
          </div>
        </div>
      )}

      {/* ONE-TIME / EDIT PREFERENCE MODAL */}
      {isPrefModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 relative overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Scholarship Degree Preferences
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Which degree levels are you interested in? (Select all that apply)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPrefModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Checkbox Options */}
            <div className="space-y-2.5 my-5">
              {DEGREE_OPTIONS.map((opt) => {
                const isSelected = selectedDegrees.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    onClick={() => toggleDegreeSelection(opt.id)}
                    className={cn(
                      'flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer select-none',
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/50 text-indigo-950 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 text-slate-700'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'w-5 h-5 rounded-md border flex items-center justify-center transition-colors',
                          isSelected
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'border-slate-300 bg-white'
                        )}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <span className="text-xs font-semibold">{opt.label}</span>
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsPrefModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePreferences}
                disabled={selectedDegrees.length === 0 || setPreferencesMutation.isPending}
                className={cn(
                  'px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold shadow-md hover:from-indigo-500 hover:to-violet-500 transition-all flex items-center gap-1.5 cursor-pointer',
                  (selectedDegrees.length === 0 || setPreferencesMutation.isPending) &&
                    'opacity-60 cursor-not-allowed'
                )}
              >
                {setPreferencesMutation.isPending ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save Preferences</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCHOLARSHIP IN-APP DETAIL MODAL */}
      {selectedScholarship && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 relative overflow-hidden animate-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-start gap-3 min-w-0">
                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 shrink-0 mt-0.5">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900 leading-snug break-words">
                    {selectedScholarship.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-2 flex-wrap text-xs">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                      <Globe className="w-3.5 h-3.5 text-slate-400" />
                      {extractDomain(selectedScholarship.sourceUrl)}
                    </span>
                    {(selectedScholarship.scholarshipDegreeLevel || selectedScholarship.degree) && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                        {selectedScholarship.scholarshipDegreeLevel || selectedScholarship.degree}
                      </span>
                    )}
                    {selectedScholarship.country && (
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-medium">
                        {selectedScholarship.country}
                      </span>
                    )}
                    {selectedScholarship.field && (
                      <span className="px-2 py-0.5 rounded-md bg-violet-50 text-violet-700 font-medium">
                        {selectedScholarship.field}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedScholarship(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Body */}
            <div className="my-4 space-y-4 overflow-y-auto pr-1 flex-1">
              {/* Deadline Card */}
              {selectedScholarship.deadline && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50/80 border border-amber-200/70 text-amber-900 text-xs">
                  <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
                  <div>
                    <span className="font-bold">Application Deadline: </span>
                    <span className="font-semibold">{selectedScholarship.deadline}</span>
                  </div>
                </div>
              )}

              {/* AI Summary / Overview Card */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50/60 to-slate-50 border border-indigo-100/80">
                <div className="flex items-center gap-1.5 font-bold text-indigo-900 text-xs mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Scholarship Overview</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {selectedScholarship.aiSummary || selectedScholarship.description}
                </p>
              </div>

              {/* Original snippet context if aiSummary exists */}
              {selectedScholarship.aiSummary &&
                selectedScholarship.description &&
                selectedScholarship.description !== selectedScholarship.aiSummary && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700 block mb-1">
                      Search Snippet:
                    </span>
                    <p className="leading-relaxed">{selectedScholarship.description}</p>
                  </div>
                )}
            </div>

            {/* Modal Actions Footer */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={(e) => handleDismiss(e, selectedScholarship.id)}
                className="w-full sm:w-auto px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left"
              >
                Dismiss Opportunity
              </button>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedScholarship(null)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Close
                </button>

                <a
                  href={selectedScholarship.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
                >
                  <span>Open Source Page</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <Link
                  href={`/scholarships/${selectedScholarship.id}/compose`}
                  onClick={() => {
                    setSelectedScholarship(null);
                    setIsOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold shadow-md hover:from-indigo-500 hover:to-violet-500 transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Draft Application Email</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
