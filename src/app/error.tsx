"use client";

import { AppShell } from "@/ui/design-system/layout/AppShell";
import { StatusPage } from "@/ui/features/status/StatusPage";
import { Action } from "@/ui/system/primitives/Action/Action";

/** Boundary for errors raised while rendering a route. */
export default function ErrorPage({
  reset,
}: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return (
    <AppShell>
      <StatusPage
        message="Something went wrong on our side. Please try again."
        >
        <Action onClick={reset} emphasis="secondary">Try again</Action>
      </StatusPage>
    </AppShell>
  );
}
