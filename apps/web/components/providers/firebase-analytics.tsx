"use client";

import { useEffect } from "react";
import { initAnalytics } from "@/lib/firebase";

/** Starts Firebase Analytics once on mount. Renders nothing. */
export function FirebaseAnalytics() {
  useEffect(() => {
    void initAnalytics();
  }, []);
  return null;
}
