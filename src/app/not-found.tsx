import { AppShell } from "@/ui/design-system/layout/AppShell";
import { StatusPage } from "@/ui/design-system/layout/StatusPage";

/** Shown for unknown URLs. */
export default function NotFound() {
  return (
    <AppShell>
      <StatusPage
        message="We can't find that page."
        action={{ label: "Back to Discover", href: "/" }}
      />
    </AppShell>
  );
}
