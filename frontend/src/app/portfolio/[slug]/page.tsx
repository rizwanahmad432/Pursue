import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { formatDateRange } from '@/lib/date-format';

// ─── Types ──────────────────────────────────────────────────────────────────────

interface EducationItem {
  id?: string;
  institution: string;
  degree: string;
  fieldOfStudy?: string | null;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
}

interface ExperienceItem {
  id?: string;
  company: string;
  role: string;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
}

interface ProjectItem {
  id?: string;
  title: string;
  description?: string | null;
  techStack?: string[];
  projectUrl?: string | null;
}

interface PublicationItem {
  id?: string;
  title: string;
  venue?: string | null;
  year?: number | null;
  link?: string | null;
}

interface NormalizedPortfolio {
  name: string;
  headline?: string | null;
  bio?: string | null;
  photoUrl?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  websiteUrl?: string | null;
  skills: string[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  publications: PublicationItem[];
}

interface RawPortfolioPayload {
  name?: string;
  headline?: string | null;
  bio?: string | null;
  photoUrl?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  websiteUrl?: string | null;
  skills?: string[];
  education?: EducationItem[];
  experience?: ExperienceItem[];
  projects?: ProjectItem[];
  publications?: PublicationItem[];
  profile?: {
    name?: string;
    headline?: string | null;
    bio?: string | null;
    photoUrl?: string | null;
    linkedinUrl?: string | null;
    githubUrl?: string | null;
    websiteUrl?: string | null;
    skills?: string[];
    education?: EducationItem[];
    experience?: ExperienceItem[];
    projects?: ProjectItem[];
    publications?: PublicationItem[];
  } | null;
}

// ─── Normalizer (handles both nested { profile: { ... } } and flat responses) ───

function normalizePortfolioData(raw: RawPortfolioPayload | null): NormalizedPortfolio | null {
  if (!raw) return null;
  const p = raw.profile || raw;

  return {
    name: raw.name || p.name || 'Anonymous Student',
    headline: p.headline ?? raw.headline ?? null,
    bio: p.bio ?? raw.bio ?? null,
    photoUrl: p.photoUrl ?? raw.photoUrl ?? null,
    linkedinUrl: p.linkedinUrl ?? raw.linkedinUrl ?? null,
    githubUrl: p.githubUrl ?? raw.githubUrl ?? null,
    websiteUrl: p.websiteUrl ?? raw.websiteUrl ?? null,
    skills: Array.isArray(p.skills)
      ? p.skills
      : Array.isArray(raw.skills)
      ? raw.skills
      : [],
    education: Array.isArray(p.education)
      ? p.education
      : Array.isArray(raw.education)
      ? raw.education
      : [],
    experience: Array.isArray(p.experience)
      ? p.experience
      : Array.isArray(raw.experience)
      ? raw.experience
      : [],
    projects: Array.isArray(p.projects)
      ? p.projects
      : Array.isArray(raw.projects)
      ? raw.projects
      : [],
    publications: Array.isArray(p.publications)
      ? p.publications
      : Array.isArray(raw.publications)
      ? raw.publications
      : [],
  };
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function ensureAbsoluteUrl(url?: string | null): string {
  if (!url) return '#';
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

// ─── Data fetching ──────────────────────────────────────────────────────────────

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

async function fetchPortfolio(slug: string): Promise<RawPortfolioPayload | null> {
  try {
    const res = await fetch(`${API_BASE}/portfolio/p/${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 }, // ISR: revalidate every 60 seconds
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

// ─── Dynamic Metadata (OG tags) ─────────────────────────────────────────────────

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = params;
  const rawData = await fetchPortfolio(slug);
  const data = normalizePortfolioData(rawData);

  if (!data) {
    return {
      title: 'Portfolio Not Found — Pursue',
      description: 'This portfolio could not be found or has not been published yet.',
    };
  }

  const title = `${data.name} — Pursue Portfolio`;
  const description =
    data.headline ||
    data.bio?.slice(0, 160) ||
    `${data.name}'s academic portfolio on Pursue.`;

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const canonicalUrl = `${siteUrl}/portfolio/${encodeURIComponent(slug)}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'Pursue',
      type: 'profile',
      ...(data.photoUrl
        ? {
            images: [
              {
                url: data.photoUrl,
                width: 800,
                height: 800,
                alt: data.name,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: data.photoUrl ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(data.photoUrl ? { images: [data.photoUrl] } : {}),
    },
  };
}

// ─── Icons ─────────────────────────────────────────────────────────────────────

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.79v8.37H6.46v-8.37M7.86 6.37a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24" />
    </svg>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.6 9h16.8M3.6 15h16.8" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3a15.3 15.3 0 0 1 4 9 15.3 15.3 0 0 1-4 9 15.3 15.3 0 0 1-4-9 15.3 15.3 0 0 1 4-9Z" />
    </svg>
  );
}

function ExternalLinkIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-4.5-6H18m0 0v4.5m0-4.5-7.5 7.5" />
    </svg>
  );
}

function BriefcaseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.075c0 1.24-1.01 2.25-2.25 2.25H6c-1.24 0-2.25-1.01-2.25-2.25V14.15m16.5 0a2.18 2.18 0 0 0 .75-1.66V8.7c0-1.24-1.01-2.25-2.25-2.25H5.25C4.01 6.45 3 7.46 3 8.7v3.79c0 .66.29 1.28.75 1.66m16.5 0-6.18 3.71a2.25 2.25 0 0 1-2.14 0L3.75 14.15M8.25 6.45V4.65c0-.83.67-1.5 1.5-1.5h4.5c.83 0 1.5.67 1.5 1.5v1.8" />
    </svg>
  );
}

function CodeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="m17.25 6.75 4.5 5.25-4.5 5.25m-10.5 0L2.25 12l4.5-5.25m7.5-3-4.5 16.5" />
    </svg>
  );
}

function BookOpenIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    </svg>
  );
}

function GraduationCapIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15v-3.75m0 0 5.25-3m-5.25 3 5.25 3" />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
    </svg>
  );
}

// ─── Section Heading ───────────────────────────────────────────────────────────

function SectionHeading({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2.5 border-b border-slate-200/80 pb-3 mb-5">
      {icon}
      <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
        {title}
      </h2>
    </div>
  );
}

// ─── Page Component (Server Component) ──────────────────────────────────────────

export default async function PortfolioPage({ params }: PageProps) {
  const { slug } = params;
  const rawData = await fetchPortfolio(slug);
  const portfolio = normalizePortfolioData(rawData);

  if (!portfolio) {
    notFound();
  }

  const {
    name,
    headline,
    bio,
    photoUrl,
    linkedinUrl,
    githubUrl,
    websiteUrl,
    skills,
    education,
    experience,
    projects,
    publications,
  } = portfolio;

  const hasSocials = Boolean(linkedinUrl || githubUrl || websiteUrl);

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-indigo-500 selection:text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">

        {/* ─── Hero Section ──────────────────────────────────────────────── */}
        <header className="relative overflow-hidden rounded-3xl bg-white border border-slate-200/80 shadow-sm">
          {/* Subtle decorative gradient banner */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-32 bg-gradient-to-br from-indigo-50 via-violet-50 to-blue-50"
          />

          <div className="relative px-6 pt-10 pb-8 sm:px-10 sm:pt-12 sm:pb-10">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
              {/* Profile Avatar */}
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden shrink-0 border-4 border-white shadow-lg ring-2 ring-indigo-500/20 bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center">
                {photoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={photoUrl}
                    alt={name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl sm:text-4xl font-bold text-indigo-600/80 select-none">
                    {getInitials(name)}
                  </span>
                )}
              </div>

              {/* Student Identity */}
              <div className="flex-1 space-y-3 min-w-0">
                <div className="space-y-1">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900">
                    {name}
                  </h1>
                  {headline && (
                    <p className="text-sm sm:text-base font-semibold text-indigo-600 leading-relaxed">
                      {headline}
                    </p>
                  )}
                </div>

                {/* Bio */}
                {bio && (
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 max-w-2xl whitespace-pre-line">
                    {bio}
                  </p>
                )}

                {/* Social Links */}
                {hasSocials && (
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
                    {linkedinUrl && (
                      <a
                        href={ensureAbsoluteUrl(linkedinUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:border-[#0A66C2]/40 hover:text-[#0A66C2] hover:bg-slate-50/80 shadow-xs transition-all duration-150"
                      >
                        <LinkedInIcon className="w-4 h-4 text-[#0A66C2]" />
                        <span>LinkedIn</span>
                      </a>
                    )}
                    {githubUrl && (
                      <a
                        href={ensureAbsoluteUrl(githubUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-900 hover:bg-slate-50/80 shadow-xs transition-all duration-150"
                      >
                        <GitHubIcon className="w-4 h-4" />
                        <span>GitHub</span>
                      </a>
                    )}
                    {websiteUrl && (
                      <a
                        href={ensureAbsoluteUrl(websiteUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:bg-slate-50/80 shadow-xs transition-all duration-150"
                      >
                        <GlobeIcon className="w-4 h-4 text-indigo-500" />
                        <span>Website</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* ─── Skills Cloud ──────────────────────────────────────────────── */}
        {skills.length > 0 && (
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm px-6 py-5 sm:px-8 sm:py-6">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
              Skills &amp; Technologies
            </h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, idx) => (
                <span
                  key={`${skill}-${idx}`}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-indigo-100 bg-indigo-50/60 text-indigo-700 transition-colors hover:bg-indigo-100"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* ─── Research Experience ────────────────────────────────────────── */}
        {experience.length > 0 && (
          <section aria-labelledby="section-experience">
            <SectionHeading
              icon={<BriefcaseIcon className="w-5 h-5 text-indigo-600" />}
              title="Research Experience"
            />
            <div className="space-y-4">
              {experience.map((exp, idx) => (
                <div
                  key={exp.id || `exp-${idx}`}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 hover:border-indigo-200 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-1.5">
                    <h3 className="text-base sm:text-[17px] font-bold text-slate-900 leading-snug">
                      {exp.role}
                    </h3>
                    <span className="text-xs font-medium text-slate-500 shrink-0 flex items-center gap-1">
                      <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDateRange(exp.startDate, exp.endDate)}</span>
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-indigo-600 mb-2.5">
                    {exp.company}
                  </p>
                  {exp.description && (
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                      {exp.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Projects ──────────────────────────────────────────────────── */}
        {projects.length > 0 && (
          <section aria-labelledby="section-projects">
            <SectionHeading
              icon={<CodeIcon className="w-5 h-5 text-indigo-600" />}
              title="Projects"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {projects.map((proj, idx) => (
                <div
                  key={proj.id || `proj-${idx}`}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 flex flex-col justify-between hover:border-indigo-200 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        {proj.title}
                      </h3>
                      {proj.projectUrl && (
                        <a
                          href={ensureAbsoluteUrl(proj.projectUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-500 hover:text-indigo-700 transition-colors shrink-0 mt-0.5 p-1 -m-1 rounded-md hover:bg-indigo-50"
                          title={`View ${proj.title}`}
                          aria-label={`View ${proj.title}`}
                        >
                          <ExternalLinkIcon className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                    {proj.description && (
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                        {proj.description}
                      </p>
                    )}
                  </div>
                  {proj.techStack && proj.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-3 mt-auto">
                      {proj.techStack.map((tech, tIdx) => (
                        <span
                          key={`${tech}-${tIdx}`}
                          className="text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Publications ──────────────────────────────────────────────── */}
        {publications.length > 0 && (
          <section aria-labelledby="section-publications">
            <SectionHeading
              icon={<BookOpenIcon className="w-5 h-5 text-indigo-600" />}
              title="Publications"
            />
            <div className="space-y-3">
              {publications.map((pub, idx) => (
                <div
                  key={pub.id || `pub-${idx}`}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 hover:border-indigo-200 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                        &ldquo;{pub.title}&rdquo;
                      </h3>
                      <p className="text-xs text-slate-500">
                        {pub.venue && (
                          <span className="font-semibold text-slate-700">{pub.venue}</span>
                        )}
                        {pub.venue && pub.year && <span> &bull; </span>}
                        {pub.year && <span>{pub.year}</span>}
                      </p>
                    </div>
                    {pub.link && (
                      <a
                        href={ensureAbsoluteUrl(pub.link)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors shrink-0 p-1 rounded hover:bg-indigo-50"
                        aria-label={`View publication ${pub.title}`}
                      >
                        <span>Paper</span>
                        <ExternalLinkIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Education ─────────────────────────────────────────────────── */}
        {education.length > 0 && (
          <section aria-labelledby="section-education">
            <SectionHeading
              icon={<GraduationCapIcon className="w-5 h-5 text-indigo-600" />}
              title="Education"
            />
            <div className="space-y-4">
              {education.map((edu, idx) => (
                <div
                  key={edu.id || `edu-${idx}`}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 hover:border-indigo-200 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-1.5">
                    <h3 className="text-base sm:text-[17px] font-bold text-slate-900">
                      {edu.degree}
                      {edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}
                    </h3>
                    <span className="text-xs font-medium text-slate-500 shrink-0 flex items-center gap-1">
                      <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDateRange(edu.startDate, edu.endDate)}</span>
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-indigo-600 mb-2">
                    {edu.institution}
                  </p>
                  {edu.description && (
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                      {edu.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Footer ────────────────────────────────────────────────────── */}
        <footer className="pt-6 pb-12 text-center">
          <div className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <span>Built with</span>
            <a
              href="/"
              className="inline-flex items-center gap-1 font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
            >
              <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-gradient-to-br from-indigo-500 to-violet-500 text-[9px] font-bold text-white shadow-xs">
                P
              </span>
              Pursue
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}
