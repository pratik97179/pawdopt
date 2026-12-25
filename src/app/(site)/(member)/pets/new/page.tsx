import type { Metadata } from "next";
import { getActor } from "@/composition/auth";
import { loadOwnArea } from "@/composition/user";
import { ListPetForm } from "@/ui/features/listing/ListPetForm";
import { createListing } from "./actions";

export const metadata: Metadata = { title: "List a pet" };

/** Where a member puts a pet up for adoption. */
export default async function NewPetPage() {
  return (
    <ListPetForm area={await loadOwnArea(await getActor())} save={createListing} />
  );
}
