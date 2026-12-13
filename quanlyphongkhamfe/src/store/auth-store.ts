'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PublicUser } from '@/types/api';

interface AuthState {
    accessToken: string | null;
    user: PublicUser | null;
    setSession: (accessToken: string, user: PublicUser) => void;
    clearAccessToken: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            accessToken: null,
            user: null,
            setSession: (accessToken, user) => set({ accessToken, user }),
            clearAccessToken: () => set({ accessToken: null, user: null }),
        }),
        {
            name: 'clinic-auth',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                accessToken: state.accessToken,
                user: state.user,
            }),
        },
    ),
);
