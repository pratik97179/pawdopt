"use client";

import { AppShell } from "@/ui/design-system/layout/AppShell";
import { StatusPage } from "@/ui/design-system/layout/StatusPage";

/** Boundary for errors raised while rendering a route. */
export default function ErrorPage({
  reset,
}: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return (
    <AppShell>
      <StatusPage
        message="Something went wrong on our side. Please try again."
        action={{ label: "Try again", onClick: reset }}
      />
    </AppShell>
  );
}
