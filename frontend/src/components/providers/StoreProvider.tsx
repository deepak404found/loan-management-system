'use client';

import { useEffect, useRef } from 'react';
import { Provider } from 'react-redux';
import { makeStore, type AppStore } from '@/store/store';
import { hydrateAuth } from '@/store/authSlice';
import { getStoredUser, getToken } from '@/utils/auth';
import type { User } from '@/types';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<AppStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  useEffect(() => {
    const token = getToken();
    const user = getStoredUser<User>();
    storeRef.current?.dispatch(hydrateAuth({ token, user }));
  }, []);

  return <Provider store={storeRef.current}>{children}</Provider>;
}
