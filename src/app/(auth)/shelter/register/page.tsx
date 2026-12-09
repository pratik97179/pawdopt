import type { Metadata } from "next";
import { PageGrid } from "@/ui/design-system/layout/PageGrid";

export const metadata: Metadata = { title: "Register your shelter" };

/** Shelter registration landing; the form arrives with shelter onboarding. */
export default function ShelterRegisterPage() {
  return (
    <PageGrid>
      <h1 className="type-title-1">Register your shelter</h1>
    </PageGrid>
  );
}
