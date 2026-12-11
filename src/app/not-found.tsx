import { SessionShell } from "./SessionShell";
import { StatusPage } from "@/ui/features/status/StatusPage";
import { Action } from "@/ui/system/primitives/Action/Action";

/** Shown for unknown URLs. */
export default function NotFound() {
  return (
    <SessionShell>
      <StatusPage
        message="We sniffed everywhere. That page isn't here."
        >
        <Action href="/" emphasis="secondary">Back to Discover</Action>
      </StatusPage>
    </SessionShell>
  );
}
