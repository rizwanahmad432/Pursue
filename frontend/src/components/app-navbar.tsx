'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Sparkles,
  Search,
  ChevronDown,
  User,
  FileText,
  Mail,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useCurrentStudent } from '@/hooks/use-auth';
import { useProfile } from '@/hooks/use-profile';
import { ScholarshipNotificationsPopover } from '@/components/scholarship-notifications-popover';
import { cn } from '@/lib/utils';

export function AppNavbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [navbarSearch, setNavbarSearch] = useState('');

  const { isAuthenticated, clearAuth, user, accessToken } = useAuthStore();
  const isAuth =
    mounted &&
    Boolean(
      isAuthenticated &&
        accessToken &&
        typeof accessToken === 'string' &&
        accessToken.trim().length > 0 &&
        accessToken !== 'undefined' &&
        accessToken !== 'null'
    );

  const { data: student } = useCurrentStudent();
  const { profile: academicProfile } = useProfile();

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayName = student?.name ?? user?.name ?? 'Scholar';
  const targetDegree = academicProfile?.targetDegree;
  const targetField = academicProfile?.targetField;
  const studentSubtitle = targetDegree
    ? `${targetDegree}${targetField ? ` in ${targetField}` : ''}`
    : student?.email || 'Graduate Researcher';

  const userInitials = displayName
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'SC';

  const isNavActive = (href: string) => {
    if (href === '/professor-directory') {
      return pathname.startsWith('/professor-directory');
    }
    return pathname === href;
  };

  const handleNavbarSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (navbarSearch.trim()) {
      router.push(`/professor-directory?query=${encodeURIComponent(navbarSearch.trim())}`);
    } else {
      router.push('/professor-directory');
    }
  };

  return (
    <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo & Main Nav Links */}
        <div className="flex items-center gap-6 shrink-0">
          <Link href={isAuth ? '/dashboard' : '/'} className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-black text-white shadow-xs shadow-indigo-600/30">
              P
            </span>
            <span className="font-extrabold text-lg text-slate-900 tracking-tight">
              Pursue
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            <Link
              href="/dashboard"
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors',
                isNavActive('/dashboard')
                  ? 'text-indigo-700 bg-indigo-50 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              )}
            >
              Dashboard
            </Link>
            <Link
              href="/cv-studio"
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors',
                isNavActive('/cv-studio')
                  ? 'text-indigo-700 bg-indigo-50 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              )}
            >
              Profile &amp; CV Studio
            </Link>
            <Link
              href="/professor-directory"
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors',
                isNavActive('/professor-directory')
                  ? 'text-indigo-700 bg-indigo-50 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              )}
            >
              Faculty Directory
            </Link>
            <Link
              href="/outreach-tracker"
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors',
                isNavActive('/outreach-tracker')
                  ? 'text-indigo-700 bg-indigo-50 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              )}
            >
              Outreach Tracker
            </Link>
          </nav>
        </div>

        {/* Search Bar */}
        <div className="hidden md:flex items-center flex-1 max-w-sm mx-2">
          <form onSubmit={handleNavbarSearch} className="relative w-full">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search faculty, universities, or domains..."
              value={navbarSearch}
              onChange={(e) => setNavbarSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition-all"
            />
          </form>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Notification Bell with Scholarship Finder & Follow-ups */}
          {isAuth && <ScholarshipNotificationsPopover />}

          {/* New Outreach Button */}
          <Link
            href="/outreach-wizard"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-xs shadow-indigo-600/25 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Outreach</span>
          </Link>

          <div className="h-5 w-px bg-slate-200 hidden sm:block" />

          {/* User Menu or Auth CTAs */}
          {isAuth ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsUserMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 p-1 rounded-2xl hover:bg-slate-100 transition-colors text-left"
              >
                <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center border border-indigo-200 shadow-2xs">
                  {userInitials}
                </div>
                <div className="hidden xl:block leading-tight">
                  <div className="text-xs font-bold text-slate-900 truncate max-w-[120px]">
                    {displayName}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate max-w-[120px]">
                    {studentSubtitle}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {/* User Dropdown Menu */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl border border-slate-200/90 shadow-xl shadow-slate-900/10 py-1.5 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3.5 py-2 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {displayName}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {student?.email || user?.email}
                    </p>
                  </div>

                  <Link
                    href="/profile-builder"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Profile Builder</span>
                  </Link>
                  <Link
                    href="/cv-studio"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    <span>CV Studio &amp; Themes</span>
                  </Link>
                  <Link
                    href="/outreach-tracker"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>Outreach Pipeline</span>
                  </Link>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      clearAuth();
                      router.push('/');
                    }}
                    className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-xs transition-all"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-1.5 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Toggle navigation"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          <Link
            href="/dashboard"
            onClick={() => setIsMobileMenuOpen(false)}
            className={cn(
              'block px-3 py-2 rounded-xl text-xs font-semibold transition-colors',
              isNavActive('/dashboard')
                ? 'text-indigo-700 bg-indigo-50 font-bold'
                : 'text-slate-700 hover:bg-slate-50'
            )}
          >
            Dashboard
          </Link>
          <Link
            href="/cv-studio"
            onClick={() => setIsMobileMenuOpen(false)}
            className={cn(
              'block px-3 py-2 rounded-xl text-xs font-semibold transition-colors',
              isNavActive('/cv-studio')
                ? 'text-indigo-700 bg-indigo-50 font-bold'
                : 'text-slate-700 hover:bg-slate-50'
            )}
          >
            Profile &amp; CV Studio
          </Link>
          <Link
            href="/professor-directory"
            onClick={() => setIsMobileMenuOpen(false)}
            className={cn(
              'block px-3 py-2 rounded-xl text-xs font-semibold transition-colors',
              isNavActive('/professor-directory')
                ? 'text-indigo-700 bg-indigo-50 font-bold'
                : 'text-slate-700 hover:bg-slate-50'
            )}
          >
            Faculty Directory
          </Link>
          <Link
            href="/outreach-tracker"
            onClick={() => setIsMobileMenuOpen(false)}
            className={cn(
              'block px-3 py-2 rounded-xl text-xs font-semibold transition-colors',
              isNavActive('/outreach-tracker')
                ? 'text-indigo-700 bg-indigo-50 font-bold'
                : 'text-slate-700 hover:bg-slate-50'
            )}
          >
            Outreach Tracker
          </Link>
        </div>
      )}
    </header>
  );
}
