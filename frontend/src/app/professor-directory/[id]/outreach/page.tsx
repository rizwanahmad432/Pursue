'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Sparkles,
  Mail,
  Building2,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { fetchProfessorById } from '@/lib/professor-api';

export default function ProfessorOutreachPlaceholderPage() {
  const params = useParams();
  const professorId = String(params.id);

  const { data: professor, isLoading } = useQuery({
    queryKey: ['professor', professorId],
    queryFn: () => fetchProfessorById(professorId),
    enabled: Boolean(professorId),
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-16">
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200/80 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link
            href={`/professor-directory/${professorId}`}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Professor Profile</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 border border-indigo-200/70 text-indigo-700">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Outreach Engine</span>
          </span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 space-y-6">
        {/* Recipient Target Banner */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Target Recipient
              </span>
              <h2 className="text-base font-bold text-slate-900">
                {isLoading ? 'Loading professor...' : professor?.name || 'Faculty Member'}
              </h2>
              {professor?.university && (
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{professor.university}</span>
                  {professor.department && <span>&bull; {professor.department}</span>}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Placeholder Feature Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-10 shadow-sm text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-violet-500/20 text-indigo-600 flex items-center justify-center mx-auto ring-1 ring-indigo-500/20 shadow-xs">
            <Sparkles className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 mb-1">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Feature In Active Development</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              AI Personalized Outreach Generator
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              We&apos;re building the automated email composer that synthesizes your CV data with{' '}
              <strong className="text-slate-800">{professor?.name || "the professor's"}</strong>{' '}
              recent breakthrough papers to draft hyper-tailored research internship pitches.
            </p>
          </div>

          {/* Planned Features Checklist */}
          <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-6 text-left max-w-md mx-auto space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              What This Module Will Do
            </span>
            <div className="space-y-2 text-xs text-slate-700">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Deep analysis of the professor&apos;s recent publications</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Automatic matching of your research projects and skills</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>One-click editable draft generation tailored for professors</span>
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={`/professor-directory/${professorId}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
            >
              <span>Review Professor&apos;s Papers</span>
            </Link>
            <Link
              href="/professor-directory"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs shadow-indigo-600/20 transition-all"
            >
              <span>Explore More Faculty</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
