'use client';

import React from 'react';
import { useToastStore } from '@/lib/toast';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export function Toaster() {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-lg shadow-slate-900/10 transition-all animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          {t.type === 'success' && (
            <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          )}
          {t.type === 'error' && (
            <div className="w-7 h-7 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
              <AlertCircle className="w-4 h-4" />
            </div>
          )}
          {t.type === 'info' && (
            <div className="w-7 h-7 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100">
              <Info className="w-4 h-4" />
            </div>
          )}

          <div className="flex-1 min-w-0 pt-0.5">
            {t.title && (
              <h4 className="text-xs font-bold text-slate-900 leading-tight">
                {t.title}
              </h4>
            )}
            <p className="text-xs text-slate-600 leading-relaxed break-words">
              {t.message}
            </p>
          </div>

          <button
            type="button"
            onClick={() => removeToast(t.id)}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 -mr-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
