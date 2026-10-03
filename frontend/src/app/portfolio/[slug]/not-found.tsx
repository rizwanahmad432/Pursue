import Link from 'next/link';

export default function PortfolioNotFound() {
  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans flex items-center justify-center px-4">
      <div className="text-center max-w-md space-y-6">
        {/* Decorative 404 */}
        <div className="relative">
          <span className="block text-[120px] sm:text-[160px] font-black text-slate-100 leading-none select-none">
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500/15 to-violet-500/15 flex items-center justify-center ring-1 ring-indigo-500/20">
              <svg
                className="w-10 h-10 text-indigo-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Message */}
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            This portfolio isn&apos;t available
          </h1>
          <p className="text-sm sm:text-base text-slate-500 leading-relaxed">
            The portfolio you&apos;re looking for doesn&apos;t exist, hasn&apos;t
            been published yet, or the link may be incorrect.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-opacity hover:opacity-90"
          >
            Go to Pursue
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            Create your own portfolio
          </Link>
        </div>

        {/* Branding */}
        <p className="text-xs text-slate-300 pt-4">
          <span className="inline-flex items-center gap-1">
            <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded bg-gradient-to-br from-indigo-500 to-violet-500 text-[8px] font-bold text-white">
              P
            </span>
            Pursue
          </span>
        </p>
      </div>
    </div>
  );
}
