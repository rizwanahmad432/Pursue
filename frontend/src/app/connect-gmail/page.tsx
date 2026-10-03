'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Loader2, ArrowRight, ShieldCheck, CheckCircle2, Inbox, MessageSquare } from 'lucide-react';
import { AuthCenteredLayout } from '@/components/auth-centered-layout';
import { useAuthStore } from '@/store/auth-store';
import { useCurrentStudent } from '@/hooks/use-auth';
import { connectGmail } from '@/hooks/use-gmail';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/lib/toast';

function ConnectGmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const { isAuthenticated, clearAuth, setUser } = useAuthStore();
  const { data: currentStudent, isLoading: isStudentLoading } = useCurrentStudent();

  const [isConnecting, setIsConnecting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  // Check if redirected back with ?gmailConnected=true
  useEffect(() => {
    const isCallbackSuccess = searchParams?.get('gmailConnected') === 'true';

    if (isCallbackSuccess) {
      setRedirecting(true);
      toast.success('Your Gmail account has been successfully linked!', 'Gmail Connected');
      queryClient.invalidateQueries({ queryKey: ['currentStudent'] });
      queryClient.invalidateQueries({ queryKey: ['gmail-status'] });

      // Clean search params and navigate to dashboard
      const timer = setTimeout(() => {
        router.replace('/dashboard');
      }, 800);
      return () => clearTimeout(timer);
    }

    // If current student already has isGmailConnected: true, go straight to dashboard
    if (currentStudent?.isGmailConnected) {
      setRedirecting(true);
      router.replace('/dashboard');
    }
  }, [searchParams, currentStudent, queryClient, router, setUser]);

  // If not authenticated at all, redirect to login
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      await connectGmail('/connect-gmail');
    } catch {
      setIsConnecting(false);
      toast.error('Unable to initialize Google connection. Please try again.');
    }
  };

  const handleSignOut = () => {
    clearAuth();
    router.replace('/login');
  };

  if (redirecting) {
    return (
      <AuthCenteredLayout>
        <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 size={32} className="animate-bounce" />
          </div>
          <h2 className="text-xl font-bold text-white">Gmail Connected!</h2>
          <p className="text-xs text-white/60">Taking you to your dashboard…</p>
          <Loader2 size={20} className="animate-spin text-indigo-400 mt-2" />
        </div>
      </AuthCenteredLayout>
    );
  }

  return (
    <AuthCenteredLayout>
      <div className="text-center">
        {/* Top Gmail Icon Badge */}
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-500/20 to-violet-500/20 text-indigo-400 border border-indigo-500/30 shadow-lg shadow-indigo-500/10">
          <Mail size={32} />
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-white">
          Connect your Gmail
        </h1>

        <p className="mt-3 text-sm text-white/70 leading-relaxed max-w-sm mx-auto">
          Pursue sends outreach emails and tracks replies directly from your inbox — connect Gmail to continue
        </p>
      </div>

      {/* Feature Value Props */}
      <div className="mt-6 space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs text-white/75">
        <div className="flex items-start gap-3">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
            <Inbox size={14} />
          </div>
          <div>
            <span className="font-semibold text-white">Direct 1-Click Sending</span>
            <p className="text-white/50 text-[11px] mt-0.5">
              Emails are sent directly from your address so professors receive authentic communication.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
            <MessageSquare size={14} />
          </div>
          <div>
            <span className="font-semibold text-white">Automated Reply Tracking</span>
            <p className="text-white/50 text-[11px] mt-0.5">
              Incoming professor replies are detected automatically in your Outreach Tracker.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
            <ShieldCheck size={14} />
          </div>
          <div>
            <span className="font-semibold text-white">Privacy Protected</span>
            <p className="text-white/50 text-[11px] mt-0.5">
              Strictly limited to outreach threads — we never inspect or store unrelated emails.
            </p>
          </div>
        </div>
      </div>

      {/* Main Connect Action */}
      <div className="mt-7 space-y-3">
        <button
          type="button"
          onClick={handleConnect}
          disabled={isConnecting || isStudentLoading}
          className="group relative flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all hover:opacity-95 hover:shadow-indigo-500/35 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isConnecting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>Redirecting to Google…</span>
            </>
          ) : (
            <>
              <Mail size={18} />
              <span>Connect Gmail</span>
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => router.push('/dashboard')}
          className="w-full py-2.5 rounded-xl text-xs font-semibold text-white/60 hover:text-white hover:bg-white/[0.05] transition-all"
        >
          Skip for now &amp; go to Dashboard &rarr;
        </button>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={handleSignOut}
            className="text-xs text-white/40 hover:text-white/70 transition-colors"
          >
            Signed in as <span className="font-medium text-white/60">{currentStudent?.email || 'Student'}</span> · <span className="underline">Sign out</span>
          </button>
        </div>
      </div>
    </AuthCenteredLayout>
  );
}

export default function ConnectGmailPage() {
  return (
    <Suspense
      fallback={
        <AuthCenteredLayout>
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="animate-spin text-indigo-400" size={32} />
            <p className="mt-3 text-xs text-white/50 font-medium">Loading…</p>
          </div>
        </AuthCenteredLayout>
      }
    >
      <ConnectGmailContent />
    </Suspense>
  );
}
