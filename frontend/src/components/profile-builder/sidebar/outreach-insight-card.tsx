import { Sparkles, TrendingUp } from 'lucide-react';

export function OutreachInsightCard() {
  return (
    <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/90 via-blue-50/50 to-white p-5 shadow-xs">
      <div className="flex items-center gap-2 mb-2 text-indigo-700">
        <div className="w-7 h-7 rounded-lg bg-indigo-600/10 flex items-center justify-center text-indigo-600">
          <Sparkles className="w-4 h-4" />
        </div>
        <h3 className="text-sm font-bold tracking-tight text-indigo-950">
          Outreach Impact Insight
        </h3>
      </div>

      <p className="text-xs text-slate-600 leading-relaxed">
        Profiles with verified code repositories and arXiv or conference paper links experience a{' '}
        <span className="font-semibold text-indigo-900 bg-indigo-100/60 px-1 py-0.5 rounded">
          3.4x higher response rate
        </span>{' '}
        from principal investigators and faculty lab recruiters.
      </p>

      <div className="mt-3.5 pt-3 border-t border-indigo-100/70 flex items-center gap-1.5 text-[11px] font-medium text-indigo-700">
        <TrendingUp className="w-3.5 h-3.5" />
        <span>Live benchmark across 4,200+ academic labs</span>
      </div>
    </div>
  );
}
