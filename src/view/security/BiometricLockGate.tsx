import type { ReactNode } from 'react';

import { useAuth } from '@/auth/auth-provider';

import { BiometricLockScreen } from './BiometricLockScreen';

/** Swaps the whole app for the Face ID / fingerprint lock screen while a restored session is locked. */
export function BiometricLockGate({ children }: { children: ReactNode }) {
  const { locked } = useAuth();
  if (locked) return <BiometricLockScreen />;
  return children;
}
