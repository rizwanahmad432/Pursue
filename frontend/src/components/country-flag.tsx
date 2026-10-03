'use client';

import React from 'react';
import * as Flags from 'country-flag-icons/react/3x2';
import { hasFlag } from 'country-flag-icons';
import { Globe } from 'lucide-react';
import { getCountryCode } from '@/lib/country-flags';

interface CountryFlagProps extends React.HTMLAttributes<HTMLSpanElement> {
  country?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  fallbackIcon?: React.ReactNode;
}

const SIZE_MAP = {
  xs: 'w-3.5 h-2.5',
  sm: 'w-4 h-3',
  md: 'w-5 h-3.5',
  lg: 'w-7 h-5',
  xl: 'w-9 h-6',
};

export function CountryFlag({
  country,
  size = 'sm',
  className = '',
  fallbackIcon,
  ...props
}: CountryFlagProps) {
  const code = getCountryCode(country);

  if (code && hasFlag(code)) {
    // Flags is an object containing SVG React components keyed by 2-letter uppercase ISO code
    const FlagComponent = (Flags as Record<string, React.ComponentType<{ className?: string; title?: string }>>)[code];

    if (FlagComponent) {
      return (
        <span
          className={`inline-flex items-center justify-center shrink-0 align-middle overflow-hidden rounded-[3px] border border-black/10 shadow-2xs ${className}`}
          {...props}
        >
          <FlagComponent className={`${SIZE_MAP[size]} object-cover block`} title={country || code} />
        </span>
      );
    }
  }

  // Fallback if flag SVG is not found
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 text-slate-400 ${className}`}
      {...props}
    >
      {fallbackIcon || <Globe className={`${SIZE_MAP[size]} stroke-[1.75]`} />}
    </span>
  );
}
