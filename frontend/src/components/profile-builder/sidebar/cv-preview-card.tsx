'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, FileText, Check } from 'lucide-react';
import type { StudentProfileData } from '@/types/profile';

interface CvPreviewCardProps {
  profile?: StudentProfileData;
  studentName?: string;
}

export function CvPreviewCard({ profile, studentName }: CvPreviewCardProps) {
  const [paperFormat, setPaperFormat] = useState<'A4' | 'US_LETTER'>('A4');

  const name = studentName || 'Candidate Researcher';
  const headline = profile?.headline || 'Academic Researcher in Computer Science';
  const education = profile?.education || [];
  const projects = profile?.projects || [];
  const publications = profile?.publications || [];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      {/* Header with Title and Format Toggles */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-900">Real-time CV Rendering</h3>
        </div>

        {/* PDF / A4 toggle pills */}
        <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[10px] font-semibold text-slate-600">
          <button
            type="button"
            onClick={() => setPaperFormat('A4')}
            className={`px-2 py-0.5 rounded-md transition-colors ${
              paperFormat === 'A4'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'hover:text-slate-900'
            }`}
          >
            A4
          </button>
          <button
            type="button"
            onClick={() => setPaperFormat('US_LETTER')}
            className={`px-2 py-0.5 rounded-md transition-colors ${
              paperFormat === 'US_LETTER'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'hover:text-slate-900'
            }`}
          >
            US Letter
          </button>
        </div>
      </div>

      {/* Mini Academic "Page" Mockup */}
      <div className="relative rounded-xl border border-slate-200 bg-[#fdfdfd] p-4 font-serif shadow-xs overflow-hidden text-slate-900 text-[10px] leading-relaxed select-none">
        <div className="absolute top-2 right-2 flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-sans font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
          <Check className="w-2.5 h-2.5" />
          LaTeX Synced
        </div>

        {/* CV Header */}
        <div className="flex flex-col items-center text-center pb-2 mb-2 border-b border-slate-200">
          {profile?.photoUrl && (
            <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-300 shadow-2xs mb-1.5 shrink-0 bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profile.photoUrl}
                alt={name}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <h4 className="text-xs font-bold tracking-tight uppercase text-slate-950 font-serif">
            {name}
          </h4>
          <p className="text-[9px] text-slate-600 italic font-sans">{headline}</p>
          <div className="flex items-center justify-center gap-2 text-[8px] text-slate-500 font-sans mt-0.5">
            {profile?.linkedinUrl && <span>LinkedIn</span>}
            {profile?.githubUrl && <span>• GitHub</span>}
            {profile?.websiteUrl && <span>• Portfolio</span>}
          </div>
        </div>

        {/* Education Section */}
        {education.length > 0 && (
          <div className="mb-2">
            <h5 className="text-[9px] font-bold tracking-wider uppercase border-b border-slate-200 pb-0.5 mb-1 text-slate-800">
              Education
            </h5>
            {education.slice(0, 2).map((edu) => (
              <div key={edu.id} className="mb-1">
                <div className="flex justify-between font-sans text-[8.5px] font-semibold text-slate-900">
                  <span className="truncate">{edu.institution}</span>
                  <span className="text-slate-500 text-[8px] shrink-0 font-normal">
                    {new Date(edu.startDate).getFullYear()} – {edu.endDate ? new Date(edu.endDate).getFullYear() : 'Present'}
                  </span>
                </div>
                <p className="text-[8px] text-slate-600 italic">{edu.degree}</p>
              </div>
            ))}
          </div>
        )}

        {/* Projects / Research Section */}
        {projects.length > 0 && (
          <div className="mb-2">
            <h5 className="text-[9px] font-bold tracking-wider uppercase border-b border-slate-200 pb-0.5 mb-1 text-slate-800">
              Selected Systems &amp; Research
            </h5>
            {projects.slice(0, 2).map((proj) => (
              <div key={proj.id} className="mb-1">
                <div className="flex justify-between font-sans text-[8.5px] font-semibold text-slate-900">
                  <span className="truncate">{proj.title}</span>
                  {proj.statusBadge && (
                    <span className="text-[7.5px] text-indigo-700 bg-indigo-50 px-1 rounded">
                      {proj.statusBadge}
                    </span>
                  )}
                </div>
                {proj.description && (
                  <p className="text-[8px] text-slate-600 line-clamp-1">
                    {proj.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Publications Section */}
        {publications.length > 0 && (
          <div>
            <h5 className="text-[9px] font-bold tracking-wider uppercase border-b border-slate-200 pb-0.5 mb-1 text-slate-800">
              Publications
            </h5>
            {publications.slice(0, 1).map((pub) => (
              <div key={pub.id} className="text-[8px]">
                <span className="font-semibold">{pub.title}</span>
                {pub.venue && <span className="text-slate-500 italic"> — {pub.venue}</span>}
              </div>
            ))}
          </div>
        )}

        {/* If completely blank */}
        {education.length === 0 && projects.length === 0 && publications.length === 0 && (
          <div className="py-6 text-center text-[10px] text-slate-400 font-sans italic">
            Add your education or research projects to populate the live preview.
          </div>
        )}
      </div>

      {/* Full Page Preview Link */}
      <div className="mt-3.5 flex justify-between items-center text-xs">
        <span className="text-[11px] text-slate-400">Preview scaled @ 28%</span>
        <Link
          href="/cv-studio"
          className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          <span>Full Page Preview</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
