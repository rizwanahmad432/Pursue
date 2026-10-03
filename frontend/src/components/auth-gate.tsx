'use client';

import React, { useEffect } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useCurrentStudent } from '@/hooks/use-auth';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { setUser } = useAuthStore();
  const { data: student } = useCurrentStudent();

  // Sync loaded student data to auth store
  useEffect(() => {
    if (student) {
      setUser(student);
    }
  }, [student, setUser]);

  return <>{children}</>;
}
