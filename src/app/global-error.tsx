"use client";

import "@/styles/globals.css";
import { StatusPage } from "@/ui/design-system/layout/StatusPage";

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
            action={{ label: "Try again", onClick: reset }}
          />
        </main>
      </body>
    </html>
  );
}
