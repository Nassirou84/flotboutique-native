import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';

import axios, { endpoints } from '@/api/client';
import { revokeDevice } from '@/api/devices/devices';
import { deleteTrustedDevice } from '@/api/trusted-devices/delete-trusted-device';
import { editProfile } from '@/api/user/edit-profile';
import { getAuthenticatedUser } from '@/api/user/get-authenticated-user';
import { refreshTokenRequest, type SessionResponse } from '@/api/user/refresh-token';
import type { Address, User } from '@/types/user';

import {
  clearBiometricCredentials,
  getBiometricCredentials,
  getBiometricEnabled,
  isBiometricAvailable,
  promptBiometricUnlock,
  saveBiometricCredentials,
  setBiometricEnabled as setBiometricEnabledStore,
} from './biometric-store';
import { getFingerprint } from './device';
import { clearRefreshToken, getRefreshToken, saveRefreshToken } from './refresh-token-store';
import { setSessionRefreshHandler } from './session-refresh';
import { isValidToken, setSession } from './utils';

type State = { loading: boolean; user: User | null; is2FaRequired: boolean; justAuthenticated: boolean };

type Action =
  | { type: 'INITIAL'; user: User | null }
  // `interactive` is true for a sign-in the user just performed (password, 2FA, Google, register), false for
  // the silent token refresh on launch: only the former should trigger the "enable biometric login?" prompt.
  | { type: 'LOGIN'; user: User; interactive: boolean }
  | { type: 'UPDATE_USER'; fields: Partial<User> }
  | { type: 'TFA_REQUIRED' }
  | { type: 'ACK_JUST_AUTHENTICATED' }
  | { type: 'LOGOUT' };

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'INITIAL':
      return { loading: false, user: action.user, is2FaRequired: false, justAuthenticated: false };
    case 'LOGIN':
      return { ...state, user: action.user, is2FaRequired: false, justAuthenticated: action.interactive };
    case 'UPDATE_USER':
      return state.user ? { ...state, user: { ...state.user, ...action.fields } } : state;
    case 'TFA_REQUIRED':
      return { ...state, user: null, is2FaRequired: true };
    case 'ACK_JUST_AUTHENTICATED':
      return { ...state, justAuthenticated: false };
    case 'LOGOUT':
      return { ...state, user: null, is2FaRequired: false, justAuthenticated: false };
  }
};

export type AuthContextType = {
  user: User | null;
  loading: boolean;
  authenticated: boolean;
  unauthenticated: boolean;
  is2FaRequired: boolean;
  /** Resolves normally when a 2FA code is required: check `is2FaRequired`, then call `confirm2FA`. */
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
  confirm2FA: (code: string, email: string) => Promise<void>;
  resend2FACode: (email: string) => Promise<void>;
  /** `idToken` comes from a native Google sign-in. */
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Whether this device can use biometrics at all (hardware + enrolled), regardless of the user's preference. */
  biometricAvailable: boolean;
  /** Whether the user opted into biometric login, i.e. whether credentials are currently stored for it. */
  biometricEnabled: boolean;
  /** Turning it on requires `credentials`, captured at the moment of a password sign-in (see `pendingPassword`); turning it off drops them. */
  setBiometricEnabled: (enabled: boolean, credentials?: { email: string; password: string }) => Promise<void>;
  /** Shows the system Face ID / fingerprint prompt. */
  unlockWithBiometrics: () => Promise<boolean>;
  /**
   * Prompts Face ID / fingerprint, then signs in with the stored email + password on success. Resolves to
   * the email used (so the caller can continue into a 2FA step, same as a manual sign-in) or null if there
   * are no stored credentials or the user cancelled the prompt. Throws, and drops the stored credentials,
   * if the server rejects them (e.g. the password changed since).
   */
  loginWithBiometrics: () => Promise<string | null>;
  /** True right after the user signed in interactively (not a silent token refresh); drives the one-time "enable biometric login?" prompt. */
  justAuthenticated: boolean;
  /** The password just used for an interactive sign-in, kept in memory only until the enable-biometric-login prompt is acknowledged. */
  pendingPassword: string | null;
  /** Call once the prompt has been shown (accepted, declined or dismissed) so it doesn't show again this sign-in. */
  acknowledgeJustAuthenticated: () => void;
  /** Saves the signed-in user's name and updates `user` with what the server stored. */
  updateProfile: (firstName: string, lastName: string) => Promise<void>;
  updatePhone: (phone: string) => Promise<void>;
  /** Replaces the whole list of delivery addresses, as the web storefront does. */
  updateAddresses: (addresses: Address[]) => Promise<void>;
  updateTwoFactor: (enabled: boolean) => Promise<void>;
  /** Revokes a trusted device on the server, then drops it from `user.trustedDevices`. */
  removeTrustedDevice: (deviceId: string) => Promise<void>;
  /** Reloads `user` from the server. Rejects on failure without touching the session. */
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    loading: true,
    user: null,
    is2FaRequired: false,
    justAuthenticated: false,
  });
  const initialized = useRef(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabledState] = useState(false);
  // The password of the sign-in that just completed, held only so the post-login "enable biometric login?"
  // prompt can store it; never persisted, and cleared once that prompt is acknowledged.
  const [pendingPassword, setPendingPassword] = useState<string | null>(null);

  useEffect(() => {
    isBiometricAvailable().then(setBiometricAvailable);
  }, []);

  // The refresh schedules itself again after each success, so it is reached through a ref.
  const refreshRef = useRef<() => Promise<string | null>>(async () => null);
  const scheduleRefresh = useCallback(() => {
    refreshRef.current();
  }, []);

  // Concurrent callers (the proactive timer below, and any number of API requests that hit a 401 at
  // once — see `src/auth/session-refresh.ts`) must share one refresh, same reasoning as the token-level
  // dedup in `refreshTokenRequest`: a rotated refresh token can only be spent once.
  const refreshingRef = useRef<Promise<string | null> | null>(null);

  // Silently refreshes the access token — proactively, shortly before it expires, or reactively when
  // the API comes back with a 401 — then schedules the next proactive refresh. Resolves to the new
  // access token, or null if the session could not be refreshed (and has been dropped).
  const refreshSession = useCallback((): Promise<string | null> => {
    refreshingRef.current ??= (async () => {
      try {
        const { access_token, user } = await refreshTokenRequest();
        if (!access_token || !isValidToken(access_token) || !user) throw new Error('Invalid refresh response');
        setSession(access_token, scheduleRefresh);
        dispatch({ type: 'LOGIN', user, interactive: false });
        return access_token;
      } catch {
        // The refresh token is no longer valid: drop the session.
        setSession(null);
        await clearRefreshToken();
        dispatch({ type: 'LOGOUT' });
        return null;
      }
    })().finally(() => {
      refreshingRef.current = null;
    });
    return refreshingRef.current;
  }, [scheduleRefresh]);

  useEffect(() => {
    refreshRef.current = refreshSession;
    setSessionRefreshHandler(refreshSession);
    return () => setSessionRefreshHandler(null);
  }, [refreshSession]);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    (async () => {
      // Self-heal: a device that had the old "lock every launch" flag set, or lost its SecureStore entry,
      // should fall back to signed-out rather than claim biometric login is ready when it has no credentials.
      const [flagEnabled, credentials] = await Promise.all([getBiometricEnabled(), getBiometricCredentials()]);
      const enabled = flagEnabled && !!credentials;
      if (flagEnabled !== enabled) await setBiometricEnabledStore(enabled);
      setBiometricEnabledState(enabled);

      try {
        const { access_token, user } = await refreshTokenRequest();
        if (access_token && isValidToken(access_token) && user) {
          setSession(access_token, scheduleRefresh);
          dispatch({ type: 'INITIAL', user });
          return;
        }
      } catch {
        // No session yet: continue as a guest.
      }
      dispatch({ type: 'INITIAL', user: null });
    })();
  }, [scheduleRefresh]);

  const startSession = useCallback(
    async (
      { access_token, refresh_token, user }: Partial<SessionResponse> & { message?: string },
      fallbackMessage: string,
    ) => {
      if (!access_token || !user) throw new Error(fallbackMessage);
      // Persist first: a session that cannot survive a restart should fail loudly at sign-in.
      if (!refresh_token) throw new Error(fallbackMessage);
      await saveRefreshToken(refresh_token);
      setSession(access_token, scheduleRefresh);
      dispatch({ type: 'LOGIN', user, interactive: true });
    },
    [scheduleRefresh],
  );

  const login = useCallback<AuthContextType['login']>(
    async (email, password) => {
      // Held until the session actually starts (directly, or after a 2FA step below), so the post-login
      // "enable biometric login?" prompt can offer to store it without asking the user to retype it.
      setPendingPassword(password);
      try {
        const fingerprint = await getFingerprint();
        const { data } = await axios.post(endpoints.auth.login, { email, password, fingerprint });
        await startSession(data, data.message || 'Login failed');
      } catch (error) {
        if ((error as { TFARequired?: boolean })?.TFARequired) {
          dispatch({ type: 'TFA_REQUIRED' });
          return;
        }
        setPendingPassword(null);
        throw error;
      }
    },
    [startSession],
  );

  const loginWithGoogle = useCallback<AuthContextType['loginWithGoogle']>(
    async (idToken) => {
      // No password involved: make sure a leftover one from an abandoned password attempt isn't offered.
      setPendingPassword(null);
      const { data } = await axios.post(endpoints.auth.googleLogin, { id_token: idToken });
      await startSession(data, data.message || 'Login with Google failed');
    },
    [startSession],
  );

  const confirm2FA = useCallback<AuthContextType['confirm2FA']>(
    async (code, email) => {
      const fingerprint = await getFingerprint();
      const { data } = await axios.post(endpoints.auth.confirm2FA, { code, email, fingerprint });
      await startSession(data, data.message || 'Two-factor authentication failed');
    },
    [startSession],
  );

  const resend2FACode = useCallback<AuthContextType['resend2FACode']>(async (email) => {
    const fingerprint = await getFingerprint();
    const { data } = await axios.post(endpoints.auth.resend2FACode, { email, fingerprint });
    if (!data.success) throw new Error(data.message || 'Resend 2FA code failed');
  }, []);

  const register = useCallback<AuthContextType['register']>(
    async (email, password, firstName, lastName) => {
      setPendingPassword(password);
      try {
        const fingerprint = await getFingerprint();
        const { data } = await axios.post(endpoints.auth.register, { email, password, firstName, lastName, fingerprint });
        await startSession(data, data.message || 'Registration failed');
      } catch (error) {
        setPendingPassword(null);
        throw error;
      }
    },
    [startSession],
  );

  const logout = useCallback(async () => {
    try {
      // The server can no longer read a cookie, so it needs the token to revoke it.
      await axios.post(endpoints.auth.logout, { refresh_token: await getRefreshToken() });
    } finally {
      // Always drop the local session, even if the server call failed.
      setSession(null);
      await clearRefreshToken();
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  const updateProfile = useCallback<AuthContextType['updateProfile']>(async (firstName, lastName) => {
    dispatch({ type: 'UPDATE_USER', fields: await editProfile({ firstName, lastName }) });
  }, []);

  const updatePhone = useCallback<AuthContextType['updatePhone']>(async (phone) => {
    dispatch({ type: 'UPDATE_USER', fields: await editProfile({ phone }) });
  }, []);

  const updateAddresses = useCallback<AuthContextType['updateAddresses']>(async (addresses) => {
    dispatch({ type: 'UPDATE_USER', fields: await editProfile({ addresses }) });
  }, []);

  const updateTwoFactor = useCallback<AuthContextType['updateTwoFactor']>(async (enabled) => {
    dispatch({ type: 'UPDATE_USER', fields: await editProfile({ twoFactor: enabled }) });
  }, []);

  const removeTrustedDevice = useCallback<AuthContextType['removeTrustedDevice']>(
    async (deviceId) => {
      const devices = state.user?.trustedDevices ?? [];
      // A key-bound device is revoked (kept, shown as blocked, its sessions end at once); only a trusted
      // device may do it. Legacy fingerprint-only devices are simply forgotten.
      if (devices.find((d) => d.id === deviceId)?.keyId) {
        await revokeDevice(Number(deviceId));
        dispatch({
          type: 'UPDATE_USER',
          fields: { trustedDevices: devices.map((d) => (d.id === deviceId ? { ...d, status: 'revoked' as const } : d)) },
        });
        return;
      }
      await deleteTrustedDevice(deviceId);
      dispatch({ type: 'UPDATE_USER', fields: { trustedDevices: devices.filter((d) => d.id !== deviceId) } });
    },
    [state.user?.trustedDevices],
  );

  const refreshUser = useCallback<AuthContextType['refreshUser']>(async () => {
    dispatch({ type: 'UPDATE_USER', fields: await getAuthenticatedUser() });
  }, []);

  const setBiometricPreference = useCallback<AuthContextType['setBiometricEnabled']>(async (enabled, credentials) => {
    if (enabled) {
      // There is nothing to log back in with otherwise: the password is only ever available right after
      // the user typed it (see `pendingPassword`), never re-derivable later from Settings.
      if (!credentials) return;
      await saveBiometricCredentials(credentials.email, credentials.password);
    } else {
      await clearBiometricCredentials();
    }
    await setBiometricEnabledStore(enabled);
    setBiometricEnabledState(enabled);
  }, []);

  const unlockWithBiometrics = useCallback<AuthContextType['unlockWithBiometrics']>(async () => promptBiometricUnlock(), []);

  const loginWithBiometrics = useCallback<AuthContextType['loginWithBiometrics']>(async () => {
    const credentials = await getBiometricCredentials();
    if (!credentials) return null;
    if (!(await promptBiometricUnlock())) return null;
    try {
      await login(credentials.email, credentials.password);
      // Biometric login is already enabled (that's why this ran), so there's nothing to offer: don't leave
      // the password `login` just stashed sitting in memory waiting for a prompt that will never show.
      setPendingPassword(null);
      return credentials.email;
    } catch (error) {
      // The stored password no longer works (changed elsewhere, revoked, etc.): drop it rather than keep
      // failing silently on every future launch.
      await clearBiometricCredentials();
      await setBiometricEnabledStore(false);
      setBiometricEnabledState(false);
      throw error;
    }
  }, [login]);

  const acknowledgeJustAuthenticated = useCallback(() => {
    setPendingPassword(null);
    dispatch({ type: 'ACK_JUST_AUTHENTICATED' });
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user: state.user,
      loading: state.loading,
      authenticated: !state.loading && !!state.user,
      unauthenticated: !state.loading && !state.user,
      is2FaRequired: state.is2FaRequired,
      biometricAvailable,
      biometricEnabled,
      setBiometricEnabled: setBiometricPreference,
      unlockWithBiometrics,
      loginWithBiometrics,
      justAuthenticated: state.justAuthenticated,
      pendingPassword,
      acknowledgeJustAuthenticated,
      login,
      register,
      confirm2FA,
      resend2FACode,
      loginWithGoogle,
      logout,
      updateProfile,
      updatePhone,
      updateAddresses,
      updateTwoFactor,
      removeTrustedDevice,
      refreshUser,
    }),
    [
      state,
      biometricAvailable,
      biometricEnabled,
      pendingPassword,
      setBiometricPreference,
      unlockWithBiometrics,
      loginWithBiometrics,
      acknowledgeJustAuthenticated,
      login,
      register,
      confirm2FA,
      resend2FACode,
      loginWithGoogle,
      logout,
      updateProfile,
      updatePhone,
      updateAddresses,
      updateTwoFactor,
      removeTrustedDevice,
      refreshUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
