import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';

import { setupReactQueryForNative } from '@/api/apiSetup';

/**
 * A dropped connection or a 5xx/408/429 is worth retrying (the request may simply have stalled);
 * a 4xx like a bad password or a validation error never will be, however many times we ask again.
 */
function isRetryableQueryError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const { status, isNetworkError } = error as { status?: number; isNetworkError?: boolean };
  if (isNetworkError) return true;
  if (typeof status === 'number') return status === 408 || status === 429 || status >= 500;
  return false;
}

/**
 * A mutation can create or charge something, so a 5xx (the server did receive it, and may have
 * partly applied it) is never retried automatically — only a true network error, where no response
 * ever came back and the request most likely never reached the server at all.
 */
function isRetryableMutationError(error: unknown): boolean {
  return !!error && typeof error === 'object' && (error as { isNetworkError?: boolean }).isNetworkError === true;
}

// Exponential backoff with jitter, capped at 30s, so a flaky connection isn't hammered with
// synchronized retries and a longer stall still eventually recovers once the network comes back.
const retryDelay = (attempt: number) => Math.min(1000 * 2 ** attempt, 30_000) * (0.5 + Math.random() / 2);

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // Queries are read-only, so retrying them freely is always safe.
          queries: { retry: (failureCount, error) => isRetryableQueryError(error) && failureCount < 5, retryDelay },
          mutations: { retry: (failureCount, error) => isRetryableMutationError(error) && failureCount < 3, retryDelay },
        },
      }),
  );
  // Once for the app's lifetime, not per render: React Query defaults to browser lifecycle events otherwise.
  useEffect(() => setupReactQueryForNative(), []);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
