import { QueryClient } from '@tanstack/react-query';

// Shared TanStack Query client. Server state lives here, keyed by resource.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, staleTime: 15000, refetchOnWindowFocus: false },
  },
});
