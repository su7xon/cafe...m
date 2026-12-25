"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import { persistOfflineCache, restoreOfflineCache } from "@/lib/offline-cache";
import { I18nProvider } from "@/lib/i18n/context";
import { FirebaseAnalytics } from "@/components/providers/firebase-analytics";

export function AppProviders({ children, nonce }: { children: React.ReactNode; nonce?: string }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 10_000, retry: 1 },
        },
      }),
  );

  // After the first render (so the server and browser HTML match), bring back
  // what the screens last showed and keep saving it.
  useEffect(() => {
    restoreOfflineCache(queryClient);
    return persistOfflineCache(queryClient);
  }, [queryClient]);

  // Light-first: counter screens are read in bright rooms, and following the
  // OS/browser dark setting made the same install look like a different app
  // on every device. Operators can still switch to dark from the user menu;
  // that saved choice is respected on later visits.
  return (
    <ThemeProvider nonce={nonce} attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
      <FirebaseAnalytics />
      <I18nProvider>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </I18nProvider>
      <Toaster position="top-center" closeButton />
    </ThemeProvider>
  );
}
