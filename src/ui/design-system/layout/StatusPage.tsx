import { EmptyState } from "../patterns/EmptyState";
import { PageGrid } from "./PageGrid";

type Action = Parameters<typeof EmptyState>[0]["action"];

/**
 * Full-page notice for 404 and errors: one sentence, a small pet photo, one action.
 * @param message The sentence shown to the user.
 * @param action Single next step.
 */
export function StatusPage({
  message,
  action,
}: Readonly<{ message: string; action: Action }>) {
  return (
    <PageGrid>
      <EmptyState
        message={message}
        photo={{
          src: "/seed/1477884213360-7e9d7dcc1e48-320.webp",
          alt: "A resting dog",
        }}
        action={action}
      />
    </PageGrid>
  );
}
