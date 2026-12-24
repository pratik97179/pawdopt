"use client";

import "@/styles/globals.css";
import { StatusPage } from "@/ui/features/status/StatusPage";
import { Action } from "@/ui/system/primitives/Action/Action";

/** Boundary for errors thrown by the root layout itself. */
export default function GlobalError({
  reset,
}: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return (
    <html lang="en">
      <body>
        <main>
          <StatusPage
            message="Something went wrong on our side. Please try again."
            photo="broken"
          >
            <Action onClick={reset}>Try again</Action>
          </StatusPage>
        </main>
      </body>
    </html>
  );
}
