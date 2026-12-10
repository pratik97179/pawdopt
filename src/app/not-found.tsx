import { SessionShell } from "./SessionShell";
import { StatusPage } from "@/ui/design-system/layout/StatusPage";

/** Shown for unknown URLs. */
export default function NotFound() {
  return (
    <SessionShell>
      <StatusPage
        message="We sniffed everywhere. That page isn't here."
        action={{ label: "Back to Discover", href: "/" }}
      />
    </SessionShell>
  );
}
