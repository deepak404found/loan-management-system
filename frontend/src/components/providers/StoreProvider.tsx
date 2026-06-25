'use client';

import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { makeStore } from '@/store/store';
import { hydrateAuth } from '@/store/authSlice';
import { getStoredUser, getToken } from '@/utils/auth';
import type { User } from '@/types';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => makeStore());

  useEffect(() => {
    const token = getToken();
    const user = getStoredUser<User>();
    store.dispatch(hydrateAuth({ token, user }));
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
