import type { Metadata } from "next";
import { StatusPage } from "@/ui/features/status/StatusPage";
import { Action } from "@/ui/system/primitives/Action/Action";

export const metadata: Metadata = { title: "Applications" };

/** Holds the applications' place until pets can be applied for. */
export default function ApplicationsPage() {
  return (
    <StatusPage message="Applications are on their way." detail="Soon you'll apply to adopt and follow each answer here." photo="applications">
      <Action href="/pets">Browse pets</Action>
    </StatusPage>
  );
}
