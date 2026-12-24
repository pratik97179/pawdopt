import type { Metadata } from "next";
import { StatusPage } from "@/ui/features/status/StatusPage";
import { Action } from "@/ui/system/primitives/Action/Action";

export const metadata: Metadata = { title: "Shortlist" };

/** Holds the shortlist's place until pets can be saved. */
export default function ShortlistPage() {
  return (
    <StatusPage message="Your shortlist is on its way." detail="Soon, every pet you heart will wait for you here." photo="shortlist">
      <Action href="/pets">Browse pets</Action>
    </StatusPage>
  );
}
