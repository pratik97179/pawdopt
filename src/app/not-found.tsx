import { SessionShell } from "./SessionShell";
import { StatusPage } from "@/ui/design-system/layout/StatusPage";

/** Shown for unknown URLs. */
export default function NotFound() {
  return (
    <SessionShell>
      <StatusPage
        message="We can't find that page."
        action={{ label: "Back to Discover", href: "/" }}
      />
    </SessionShell>
  );
}
