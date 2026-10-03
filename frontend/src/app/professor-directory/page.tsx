'use client';

import React, { useState, useEffect, useTransition, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import {
  Search,
  GraduationCap,
  Building2,
  Globe,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowRight,
  BookOpen,
  Compass,
  Sparkles,
} from 'lucide-react';
import { AppNavbar } from '@/components/app-navbar';
import { ProfessorAvatar } from '@/components/professor-avatar';
import { CountryFlag } from '@/components/country-flag';
import { getCountryDisplay } from '@/lib/country-flags';
import { useProfessors } from '@/hooks/use-professors';
import type { ProfessorListItem, ProfessorRecentPaper } from '@/types/professor';
import { cn } from '@/lib/utils';

// ─── Known Domains & Institutions ──────────────────────────────────────────────

const RESEARCH_DOMAINS = [
  'All Domains',
  'Machine Learning',
  'Artificial Intelligence',
  'Robotics',
  'Computer Systems',
  'Natural Language Processing',
  'Computer Vision',
  'Bioinformatics',
  'Computational Biology',
  'Distributed Systems',
  'Quantum Computing',
  'Physics',
  'Reinforcement Learning',
  'Control Systems',
];

const INSTITUTIONS = [
  'All Institutions',
  'Stanford University',
  'MIT',
  'UC Berkeley',
  'Carnegie Mellon University',
  'Oxford University',
  'University of Tokyo',
  'Harvard University',
  'ETH Zurich',
  'University of Cambridge',
  'University of Toronto',
];

const COUNTRIES = [
  'All Countries',
  'United States',
  'United Kingdom',
  'Canada',
  'Germany',
  'Switzerland',
  'Japan',
  'Australia',
  'Singapore',
];

const SORT_OPTIONS = [
  'Most Relevant',
  'Recently Published',
  'Name (A–Z)',
];

// ─── Loading Skeleton ──────────────────────────────────────────────────────────

function ProfessorCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between h-full animate-pulse space-y-5">
      <div className="flex-1 space-y-4">
        {/* Header: Avatar + Identity */}
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-slate-200 shrink-0" />
          <div className="flex-1 space-y-2 min-w-0">
            <div className="h-5 w-3/4 bg-slate-200 rounded" />
            <div className="h-3.5 w-1/2 bg-slate-100 rounded" />
            <div className="h-3.5 w-2/3 bg-slate-100 rounded" />
          </div>
        </div>

        {/* Badges shimmer */}
        <div className="flex gap-2">
          <div className="h-5 w-20 bg-slate-100 rounded-md" />
          <div className="h-5 w-24 bg-slate-100 rounded-md" />
        </div>

        {/* Research focus label & pills */}
        <div className="space-y-2 pt-2">
          <div className="h-3 w-32 bg-slate-200 rounded" />
          <div className="flex flex-wrap gap-1.5">
            <div className="h-6 w-20 bg-slate-100 rounded-md" />
            <div className="h-6 w-28 bg-slate-100 rounded-md" />
            <div className="h-6 w-24 bg-slate-100 rounded-md" />
          </div>
        </div>

        {/* Papers highlight boxes */}
        <div className="space-y-2 pt-2">
          <div className="h-16 w-full bg-slate-50 border-l-2 border-slate-200 rounded-r-lg" />
          <div className="h-16 w-full bg-slate-50 border-l-2 border-slate-200 rounded-r-lg" />
        </div>
      </div>

      {/* Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-100 mt-auto">
        <div className="h-9 bg-slate-100 rounded-xl" />
        <div className="h-9 bg-slate-200 rounded-xl" />
      </div>
    </div>
  );
}

// ─── Single Professor Card ─────────────────────────────────────────────────────

function ProfessorCard({ professor }: { professor: ProfessorListItem }) {
  const {
    id,
    name,
    university,
    country,
    department,
    websiteUrl,
    researchFields = [],
    recentPapers = [],
  } = professor;

  return (
    <article className="bg-white rounded-2xl border border-slate-200/90 hover:border-indigo-200/90 shadow-sm hover:shadow-md transition-all duration-200 p-6 flex flex-col h-full group">
      {/* Upper Content: Takes flex-1 so button row is consistently pinned to bottom */}
      <div className="flex-1 flex flex-col space-y-4">
        {/* Top: Avatar & Professor Identity */}
        <div className="flex items-start gap-3.5">
          {/* Avatar (real photo with fallback to deterministic initials) */}
          <ProfessorAvatar
            name={name}
            photoUrl={professor.photoUrl}
            size="md"
          />

          <div className="flex-1 min-w-0">
            <h3
              className="text-base font-bold text-slate-900 tracking-tight leading-snug group-hover:text-indigo-600 transition-colors line-clamp-1"
              title={name}
            >
              {name}
            </h3>

            {department && (
              <p
                className="text-xs text-slate-500 line-clamp-2 leading-relaxed mt-0.5"
                title={department}
              >
                {department}
              </p>
            )}

            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mt-1 min-w-0">
              <Building2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span className="truncate" title={university}>{university}</span>
            </div>

            {/* Professor Website Link */}
            {websiteUrl && (
              <div className="pt-1">
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 hover:underline transition-colors group/link max-w-full truncate"
                  title={`Open website: ${websiteUrl}`}
                >
                  <Globe className="w-3 h-3 text-indigo-500 shrink-0" />
                  <span className="truncate">View Website</span>
                  <ExternalLink className="w-2.5 h-2.5 text-indigo-400 group-hover/link:text-indigo-600 shrink-0" />
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Real Data Badges with Country Flag */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {country && (() => {
            const { name: countryName } = getCountryDisplay(country);
            return (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200/80">
                <CountryFlag country={country} size="xs" />
                <span>{countryName}</span>
              </span>
            );
          })()}
        </div>

        {/* Active Research Focus (Capped to max 3 tags + '+N more' pill) */}
        {researchFields && researchFields.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Active Research Focus
            </h4>
            <div className="flex flex-wrap items-center gap-1.5">
              {researchFields.slice(0, 3).map((field, idx) => (
                <span
                  key={`${field}-${idx}`}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50/70 border border-indigo-100/80 text-indigo-700 transition-colors hover:bg-indigo-100 truncate max-w-[170px]"
                  title={field}
                >
                  {field}
                </span>
              ))}
              {researchFields.length > 3 && (
                <span
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200/80 cursor-default"
                  title={researchFields.slice(3).join(', ')}
                >
                  +{researchFields.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Recent Papers (Both papers shown with line-clamp-2 titles) */}
        {recentPapers && recentPapers.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span className="flex items-center gap-1">
                <BookOpen className="w-3 h-3 text-slate-400" />
                <span>Recent Publications</span>
              </span>
              <span>{recentPapers.length} {recentPapers.length === 1 ? 'Paper' : 'Papers'}</span>
            </div>

            <div className="space-y-2">
              {recentPapers.slice(0, 2).map((paper: ProfessorRecentPaper, idx: number) => {
                const venueYearLabel = paper.venue && paper.year
                  ? `${paper.venue} ${paper.year}`
                  : paper.venue || (paper.year ? String(paper.year) : 'Publication');

                return (
                  <div
                    key={paper.id || `paper-${idx}`}
                    className="border-l-2 border-indigo-500 bg-slate-50/80 hover:bg-indigo-50/30 p-2.5 rounded-r-xl space-y-0.5 transition-colors"
                  >
                    <span className="block text-[10px] font-bold text-indigo-600 truncate">
                      Recent Publication ({venueYearLabel})
                    </span>
                    <p
                      className="text-xs font-medium text-slate-800 line-clamp-2 leading-relaxed"
                      title={paper.title}
                    >
                      &ldquo;{paper.title}&rdquo;
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Card Actions (Bottom Buttons pinned to bottom via mt-auto) */}
      <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-100 mt-auto">
        <Link
          href={`/professor-directory/${id}`}
          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-2xs transition-all text-center"
        >
          <span>View Profile</span>
        </Link>
        <Link
          href={`/professor-directory/${id}/outreach`}
          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs shadow-indigo-600/20 transition-all text-center"
        >
          <span>Outreach</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}

// ─── Directory Inner Component (URL Params driven) ─────────────────────────────

function ProfessorDirectoryContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  // Read filters from URL
  const queryParam = searchParams.get('query') || '';
  const fieldParam = searchParams.get('field') || 'All Domains';
  const universityParam = searchParams.get('university') || 'All Institutions';
  const countryParam = searchParams.get('country') || 'All Countries';
  const sortParam = searchParams.get('sortBy') || 'Most Relevant';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);

  // Local state for debounced search input
  const [searchInput, setSearchInput] = useState<string>(queryParam);

  // Sync search input if URL changes externally
  useEffect(() => {
    setSearchInput(queryParam);
  }, [queryParam]);

  // Push new params to URL
  const updateUrlParams = (newParams: Record<string, string | number | null>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(newParams).forEach(([key, val]) => {
      if (val === null || val === '' || val === 'All Domains' || val === 'All Institutions' || val === 'All Countries' || val === 'Most Relevant') {
        params.delete(key);
      } else {
        params.set(key, String(val));
      }
    });

    startTransition(() => {
      const queryString = params.toString();
      router.push(queryString ? `${pathname}?${queryString}` : pathname);
    });
  };

  // Debounced search effect (350ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== queryParam) {
        updateUrlParams({ query: searchInput, page: 1 });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]); // eslint-disable-line react-hooks/exhaustive-deps

  // Construct query object for React Query
  const queryArgs = {
    query: queryParam || undefined,
    field: fieldParam !== 'All Domains' ? fieldParam : undefined,
    university: universityParam !== 'All Institutions' ? universityParam : undefined,
    country: countryParam !== 'All Countries' ? countryParam : undefined,
    page: pageParam,
    limit: 12,
  };

  const { data, isLoading, isError, error } = useProfessors(queryArgs);

  const professors = data?.professors || [];
  const total = data?.total ?? 0;
  const currentPage = data?.page ?? pageParam;
  const totalPages = data?.totalPages ?? Math.max(1, Math.ceil(total / 12));

  const hasActiveFilters = Boolean(
    queryParam ||
    fieldParam !== 'All Domains' ||
    universityParam !== 'All Institutions' ||
    countryParam !== 'All Countries'
  );

  const handleClearFilters = () => {
    setSearchInput('');
    startTransition(() => {
      router.push(pathname);
    });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col">
      {/* ─── TOP APP NAVBAR (Consistent with Dashboard & CV Studio) ─────────── */}
      <AppNavbar />

      {/* ─── HERO & HEADER ─────────────────────────────────────────────────── */}
      <section className="bg-white border-b border-slate-200/80 pt-10 pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              {/* Eyebrow badge */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 border border-indigo-200/70 text-indigo-700 shadow-2xs">
                  <Compass className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Faculty &amp; Lab Intelligence</span>
                </div>
                <Link
                  href="/outreach-wizard"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-xs transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Try Guided Outreach Wizard →</span>
                </Link>
              </div>

              {/* Title & Subheading */}
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Professor &amp; Lab Directory
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Discover leading principal investigators, explore recent breakthrough publications,
                and connect directly for research internships, PhD positions, and academic collaborations.
              </p>
            </div>

            {/* Top-Right Stat Card: ACTIVE [X] Professors */}
            <div className="shrink-0 bg-slate-50 border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex items-center gap-4 shadow-2xs">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-xs">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Faculty Network
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black tracking-tight text-slate-900">
                    {isLoading ? '...' : total}
                  </span>
                  <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    ACTIVE Professors
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ─── SEARCH & FILTER CONTROLS ───────────────────────────────────── */}
          <div className="pt-2 space-y-4">
            {/* Full-width Search Bar */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by professor, keyword, or paper title..."
                className="w-full pl-12 pr-10 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 text-sm font-medium text-slate-900 placeholder-slate-400 transition-all outline-none shadow-2xs"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Filter Row: Domain, Institution, Country, Sort By */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Domain Dropdown */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Domain
                </label>
                <select
                  value={fieldParam}
                  onChange={(e) => updateUrlParams({ field: e.target.value, page: 1 })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 text-xs font-semibold text-slate-700 outline-none transition-all shadow-2xs cursor-pointer"
                >
                  {RESEARCH_DOMAINS.map((domain) => (
                    <option key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </select>
              </div>

              {/* Institution Dropdown */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Institution
                </label>
                <select
                  value={universityParam}
                  onChange={(e) => updateUrlParams({ university: e.target.value, page: 1 })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 text-xs font-semibold text-slate-700 outline-none transition-all shadow-2xs cursor-pointer"
                >
                  {INSTITUTIONS.map((inst) => (
                    <option key={inst} value={inst}>
                      {inst}
                    </option>
                  ))}
                </select>
              </div>

              {/* Country Dropdown */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Country
                </label>
                <select
                  value={countryParam}
                  onChange={(e) => updateUrlParams({ country: e.target.value, page: 1 })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 text-xs font-semibold text-slate-700 outline-none transition-all shadow-2xs cursor-pointer"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By Dropdown (Cosmetic / UI Sort) */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Sort Order
                </label>
                <select
                  value={sortParam}
                  onChange={(e) => updateUrlParams({ sortBy: e.target.value, page: 1 })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 text-xs font-semibold text-slate-700 outline-none transition-all shadow-2xs cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      Sort by: {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── MAIN RESULTS SECTION ─────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Results Header: Count & Clear Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-900">
              {isLoading ? (
                'Searching faculty...'
              ) : (
                `Showing ${professors.length} of ${total} ${total === 1 ? 'professor' : 'professors'}`
              )}
            </span>
            {hasActiveFilters && (
              <span className="text-xs text-slate-400 font-medium">
                (filtered)
              </span>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors self-start sm:self-auto"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear all filters</span>
            </button>
          )}
        </div>

        {/* ─── ERROR STATE ─────────────────────────────────────────────────── */}
        {isError && (
          <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-center space-y-3">
            <p className="text-sm font-semibold">
              Failed to load professors. {error?.message}
            </p>
            <button
              type="button"
              onClick={() => handleClearFilters()}
              className="px-4 py-2 bg-white border border-rose-300 rounded-xl text-xs font-bold text-rose-700 hover:bg-rose-100 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* ─── LOADING SKELETON GRID ───────────────────────────────────────── */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProfessorCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* ─── EMPTY STATE ─────────────────────────────────────────────────── */}
        {!isLoading && !isError && professors.length === 0 && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center max-w-md mx-auto space-y-4 shadow-sm my-8">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto shadow-2xs">
              <Search className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-slate-900">
                No professors match your filters
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Try searching with broader terms, removing a domain or country filter, or check spelling.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all"
            >
              <span>Clear filters</span>
            </button>
          </div>
        )}

        {/* ─── PROFESSORS 3-COLUMN GRID ────────────────────────────────────── */}
        {!isLoading && !isError && professors.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {professors.map((professor) => (
              <ProfessorCard key={professor.id} professor={professor} />
            ))}
          </div>
        )}

        {/* ─── PAGINATION CONTROLS ─────────────────────────────────────────── */}
        {!isLoading && totalPages > 1 && (
          <div className="pt-8 pb-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/80">
            <span className="text-xs font-medium text-slate-500">
              Page {currentPage} of {totalPages}
            </span>

            <div className="flex items-center gap-1.5">
              {/* Previous Page Button */}
              <button
                type="button"
                onClick={() => updateUrlParams({ page: Math.max(1, currentPage - 1) })}
                disabled={currentPage <= 1}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs transition-all"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              {/* Numbered Page Buttons */}
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pNum = idx + 1;
                  const isActive = pNum === currentPage;

                  return (
                    <button
                      key={pNum}
                      type="button"
                      onClick={() => updateUrlParams({ page: pNum })}
                      className={cn(
                        'w-8 h-8 rounded-xl text-xs font-bold transition-all shadow-2xs',
                        isActive
                          ? 'bg-indigo-600 text-white shadow-indigo-600/20'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      )}
                    >
                      {pNum}
                    </button>
                  );
                })}
              </div>

              {/* Next Page Button */}
              <button
                type="button"
                onClick={() => updateUrlParams({ page: Math.min(totalPages, currentPage + 1) })}
                disabled={currentPage >= totalPages}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs transition-all"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ─── Exported Page (wrapped in Suspense for useSearchParams) ───────────────────

export default function ProfessorDirectoryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] p-10 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
        </div>
      }
    >
      <ProfessorDirectoryContent />
    </Suspense>
  );
}
