'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/usePermission';
import { Role } from '@/shared/rbac';
import { getRoleHomePath } from '@/utils/roleRedirect';

export function HomeRedirect() {
  const { token, user, hydrated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    if (!token || !user) {
      router.replace('/login');
      return;
    }
    router.replace(getRoleHomePath(user.role as Role));
  }, [hydrated, token, user, router]);

  return (
    <div className="flex min-h-screen items-center justify-center text-slate-500">Loading...</div>
  );
}
