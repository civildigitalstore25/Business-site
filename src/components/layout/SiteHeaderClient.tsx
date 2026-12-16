"use client";

import { useHydrated } from "@/hooks/useHydrated";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteHeaderShell } from "@/components/layout/SiteHeaderShell";

export function SiteHeaderClient() {
  const hydrated = useHydrated();
  if (!hydrated) return <SiteHeaderShell />;
  return <SiteHeader />;
}
