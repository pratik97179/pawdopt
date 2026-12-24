import { StatusPage } from "@/ui/features/status/StatusPage";
import { Action } from "@/ui/system/primitives/Action/Action";

export default function PetNotFound() {
  return (
    <StatusPage
      message="This pet's page has moved on."
      >
      <Action href="/pets" emphasis="secondary">Browse pets</Action>
    </StatusPage>
  );
}
