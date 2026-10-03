'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';

export function getInitials(name?: string | null): string {
  if (!name) return 'PR';
  const cleanName = name
    .replace(/^(Dr\.|Prof\.|Professor|Associate Professor|Assistant Professor)\s+/i, '')
    .trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * 8 Tasteful on-brand color palettes deterministically selected by name hash
 */
const AVATAR_PALETTES = [
  {
    bg: 'bg-gradient-to-br from-indigo-50 to-indigo-100',
    text: 'text-indigo-700',
    border: 'border-indigo-200/80',
    ring: 'group-hover:ring-indigo-500/20',
  },
  {
    bg: 'bg-gradient-to-br from-violet-50 to-purple-100',
    text: 'text-violet-700',
    border: 'border-violet-200/80',
    ring: 'group-hover:ring-violet-500/20',
  },
  {
    bg: 'bg-gradient-to-br from-sky-50 to-blue-100',
    text: 'text-sky-700',
    border: 'border-sky-200/80',
    ring: 'group-hover:ring-sky-500/20',
  },
  {
    bg: 'bg-gradient-to-br from-teal-50 to-emerald-100',
    text: 'text-teal-700',
    border: 'border-teal-200/80',
    ring: 'group-hover:ring-teal-500/20',
  },
  {
    bg: 'bg-gradient-to-br from-amber-50 to-orange-100',
    text: 'text-amber-700',
    border: 'border-amber-200/80',
    ring: 'group-hover:ring-amber-500/20',
  },
  {
    bg: 'bg-gradient-to-br from-rose-50 to-pink-100',
    text: 'text-rose-700',
    border: 'border-rose-200/80',
    ring: 'group-hover:ring-rose-500/20',
  },
  {
    bg: 'bg-gradient-to-br from-slate-100 to-slate-200',
    text: 'text-slate-700',
    border: 'border-slate-300/80',
    ring: 'group-hover:ring-slate-500/20',
  },
  {
    bg: 'bg-gradient-to-br from-cyan-50 to-sky-100',
    text: 'text-cyan-700',
    border: 'border-cyan-200/80',
    ring: 'group-hover:ring-cyan-500/20',
  },
];

function getPaletteForName(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_PALETTES.length;
  return AVATAR_PALETTES[index];
}

interface ProfessorAvatarProps {
  name: string;
  photoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function ProfessorAvatar({
  name,
  photoUrl,
  size = 'md',
  className,
}: ProfessorAvatarProps) {
  const [imageError, setImageError] = useState(false);
  const initials = getInitials(name);
  const palette = getPaletteForName(name || 'Professor');

  const sizeClasses = {
    sm: 'w-10 h-10 rounded-xl text-xs font-extrabold',
    md: 'w-12 h-12 rounded-2xl text-sm font-bold',
    lg: 'w-14 h-14 rounded-2xl text-base font-extrabold',
    xl: 'w-24 h-24 sm:w-28 sm:h-28 rounded-3xl text-2xl sm:text-3xl font-black',
  }[size];

  const hasValidPhoto = Boolean(photoUrl && photoUrl.trim().length > 0 && !imageError);

  if (hasValidPhoto) {
    return (
      <div
        className={cn(
          'relative overflow-hidden shrink-0 border border-slate-200/90 shadow-2xs group-hover:ring-2 transition-all',
          sizeClasses,
          palette.ring,
          className
        )}
      >
        <img
          src={photoUrl!}
          alt={name}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover object-center"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'shrink-0 border flex items-center justify-center shadow-2xs select-none transition-all group-hover:ring-2',
        sizeClasses,
        palette.bg,
        palette.text,
        palette.border,
        palette.ring,
        className
      )}
      title={name}
    >
      {initials}
    </div>
  );
}
