import { StatusPage } from "@/ui/features/status/StatusPage";
import { Action } from "@/ui/system/primitives/Action/Action";

/** Shown inside the shell for unknown URLs. */
export default function NotFound() {
  return (
    <StatusPage message="We sniffed everywhere. That page isn't here.">
      <Action href="/">Back to Discover</Action>
    </StatusPage>
  );
}
