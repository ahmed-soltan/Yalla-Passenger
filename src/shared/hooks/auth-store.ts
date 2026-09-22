import { create } from 'zustand';

import { secureStorage, storageKeys } from '@/shared/lib/storage';

type AuthState = {
  status: 'checking' | 'authenticated' | 'unauthenticated';
  user: User | null;

  hydrate: () => Promise<void>;
  signIn: (sessionId: string) => Promise<void>;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  status: 'checking',
  user: null,

  hydrate: async () => {
    const sessionId = await secureStorage.get(storageKeys.sessionId);

    if (!sessionId) {
      set({
        status: 'unauthenticated',
        user: null,
      });
      return;
    }

    try {
      const user = await fetchCurrentUser();

      set({
        status: 'authenticated',
        user,
      });
    } catch (error) {
      await secureStorage.remove(storageKeys.sessionId);

      set({
        status: 'unauthenticated',
        user: null,
      });
    }
  },

  signIn: async (sessionId) => {
    await secureStorage.set(storageKeys.sessionId, sessionId);

    set({
      status: 'authenticated',
    });
  },

  signOut: async () => {
    await secureStorage.remove(storageKeys.sessionId);

    set({
      status: 'unauthenticated',
      user: null,
    });
  },
}));
