import { StatusPage } from "@/ui/features/status/StatusPage";
import { Action } from "@/ui/system/primitives/Action/Action";

/** Shown for a pet that was adopted, removed or never listed. */
export default function PetNotFound() {
  return (
    <StatusPage
      message="This pet's page has moved on."
      photo="left"
    >
      <Action href="/pets">Browse pets</Action>
    </StatusPage>
  );
}
