import { StatusPage } from "@/ui/design-system/layout/StatusPage";

export default function PetNotFound() {
  return (
    <StatusPage
      message="This pet's page has moved on."
      action={{ label: "Browse pets", href: "/pets" }}
    />
  );
}
