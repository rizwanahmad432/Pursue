'use client';

import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import type { StudentProfileData } from '@/types/profile';

interface ProfileReadinessCardProps {
  profile?: StudentProfileData;
}

export function ProfileReadinessCard({ profile }: ProfileReadinessCardProps) {
  const hasBasicInfo = Boolean(profile?.headline || profile?.bio);
  const educationCount = profile?.education?.length ?? 0;
  const experienceCount = profile?.experience?.length ?? 0;
  const projectsCount = profile?.projects?.length ?? 0;
  const publicationsCount = profile?.publications?.length ?? 0;

  let validatedSections = 0;
  if (hasBasicInfo) validatedSections++;
  if (educationCount > 0) validatedSections++;
  if (experienceCount > 0) validatedSections++;
  if (projectsCount > 0) validatedSections++;
  if (publicationsCount > 0) validatedSections++;

  let statusText = 'Needs Work';
  let statusBadgeClass = 'bg-amber-50 text-amber-700 border-amber-200';

  if (validatedSections >= 5) {
    statusText = 'Exceptional';
    statusBadgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (validatedSections >= 4) {
    statusText = 'Strong Draft';
    statusBadgeClass = 'bg-indigo-50 text-indigo-700 border-indigo-200';
  } else if (validatedSections >= 2) {
    statusText = 'In Progress';
    statusBadgeClass = 'bg-blue-50 text-blue-700 border-blue-200';
  }

  // Circular progress calculations (radius = 32, circumference = 2 * PI * 32 ~= 201)
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = validatedSections / 5;
  const strokeDashoffset = circumference - progressRatio * circumference;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-slate-900">Profile Readiness</h2>
        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusBadgeClass}`}
        >
          {statusText}
        </span>
      </div>

      {/* Circular Progress & Metric */}
      <div className="flex items-center gap-4 py-2 mb-4 border-b border-slate-100">
        <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
          <svg className="w-20 h-20 -rotate-90 transform" viewBox="0 0 80 80">
            {/* Background Track */}
            <circle
              cx="40"
              cy="40"
              r={radius}
              className="text-slate-100 stroke-current"
              strokeWidth="7"
              fill="transparent"
            />
            {/* Progress Arc */}
            <circle
              cx="40"
              cy="40"
              r={radius}
              className="text-indigo-600 stroke-current transition-all duration-500 ease-out"
              strokeWidth="7"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center pointer-events-none">
            <span className="text-base font-bold text-slate-900 leading-none">
              {validatedSections}/5
            </span>
            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-medium mt-0.5">
              Ready
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-800">
            {validatedSections} of 5 Sections Validated
          </p>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Complete your research profile to maximize admission &amp; lab match score.
          </p>
        </div>
      </div>

      {/* Readiness Checklist */}
      <ul className="space-y-2.5 text-xs">
        {/* Affiliation */}
        <li className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate text-slate-700">
            {educationCount > 0 ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <span className="truncate">Institutional Affiliation Verified</span>
          </div>
          <span className="text-[11px] font-medium text-slate-500 shrink-0">
            {educationCount > 0 ? 'Verified' : 'Pending'}
          </span>
        </li>

        {/* GPA & Major (Static note as requested) */}
        <li className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate text-slate-700">
            {profile?.education?.some((e) => e.fieldOfStudy) ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
            )}
            <span className="truncate" title="GPA field follow-up in Phase 3">
              Cumulative GPA &amp; Major Listed
            </span>
          </div>
          <span className="text-[11px] font-medium text-slate-400 shrink-0">
            {profile?.education?.some((e) => e.fieldOfStudy) ? 'Major Listed' : 'GPA Pending'}
          </span>
        </li>

        {/* Research Appointments */}
        <li className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate text-slate-700">
            {experienceCount > 0 ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <span className="truncate">Relevant Research Appointments</span>
          </div>
          <span className="text-[11px] font-semibold text-slate-600 shrink-0">
            {experienceCount} logged
          </span>
        </li>

        {/* Projects */}
        <li className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate text-slate-700">
            {projectsCount > 0 ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <span className="truncate">Independent Systems &amp; Projects</span>
          </div>
          <span className="text-[11px] font-semibold text-slate-600 shrink-0">
            {projectsCount} logged
          </span>
        </li>

        {/* Publications */}
        <li className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate text-slate-700">
            {publicationsCount > 0 ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <span className="truncate">Peer-Reviewed or Pre-prints</span>
          </div>
          <span className="text-[11px] font-semibold text-slate-600 shrink-0">
            {publicationsCount > 0 ? `${publicationsCount} papers` : 'Pending'}
          </span>
        </li>
      </ul>
    </div>
  );
}
