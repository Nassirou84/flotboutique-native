// Lets the API client (`src/api/client.ts`) trigger the same silent refresh `AuthProvider` schedules
// proactively, but reactively on a 401 — e.g. when the app was backgrounded past the access token's
// expiry and the proactive timer never got to fire. Set by `AuthProvider` on mount; a module-level
// indirection avoids a circular import between the client and the provider.
let handler: (() => Promise<string | null>) | null = null;

export const setSessionRefreshHandler = (fn: (() => Promise<string | null>) | null) => {
  handler = fn;
};

/** Resolves to a fresh access token, or null if there is no session to refresh / it failed. */
export const requestSessionRefresh = (): Promise<string | null> => (handler ? handler() : Promise.resolve(null));
