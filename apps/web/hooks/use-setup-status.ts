"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

// Public, unauthenticated — whether any restaurant has been registered on
// this self-hosted instance yet. Drives whether "/" shows the full
// marketing pitch (unclaimed install) or just Sign in + View documentation
// (someone already completed setup — see MarketingHomePage).
export type SetupStatus = {
  isSetup: boolean;
  /** A visitor may create an account: first-run setup, or the host opted in to public sign-up. */
  signupOpen: boolean;
  /** First-run setup needs the token only the server operator can read. */
  setupTokenRequired: boolean;
};

export function useSetupStatus() {
  return useQuery({
    queryKey: ["auth", "setup-status"],
    queryFn: () => api.get<SetupStatus>("/auth/setup-status"),
    staleTime: 60_000,
    retry: 1,
  });
}
