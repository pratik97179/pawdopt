import type { ReactNode } from "react";
import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { EmptyState } from "@/ui/system/compositions/EmptyState/EmptyState";

/**
 * Full-page notice for 404s and errors: one sentence, a resting dog and one
 * next step.
 * @param message the sentence shown
 * @param children the single action
 */
export function StatusPage({
  message,
  children,
}: Readonly<{ message: string; children: ReactNode }>) {
  return (
    <PageGrid>
      <EmptyState
        message={message}
        photo={{ src: "/seed/1477884213360-7e9d7dcc1e48-320.webp", alt: "A resting dog" }}
      >
        {children}
      </EmptyState>
    </PageGrid>
  );
}
