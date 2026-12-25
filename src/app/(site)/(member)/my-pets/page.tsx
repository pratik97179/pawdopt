import type { Metadata } from "next";
import { getActor } from "@/composition/auth";
import { loadOwnListings } from "@/composition/listing";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { MyPets } from "@/ui/features/listing/MyPets";
import styles from "@/ui/features/listing/MyPets.module.css";
import { StatusPage } from "@/ui/features/status/StatusPage";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { Action } from "@/ui/system/primitives/Action/Action";
import { setListingStatus } from "./actions";

export const metadata: Metadata = { title: "My pets" };

/** The pets the signed-in member has listed. */
export default async function MyPetsPage() {
  const pets = await loadOwnListings(await getActor());
  if (!pets.length) {
    return (
      <StatusPage
        message="You haven’t listed a pet yet."
        detail="Pets you list will show up here."
        photo="messages"
      >
        <Action href="/pets/new">List a pet</Action>
      </StatusPage>
    );
  }
  return (
    <PageTransition>
      <PageGrid>
        <header className={styles.head}>
          <h1 className="type-title-1">My pets</h1>
          <Action href="/pets/new">List a pet</Action>
        </header>
        <MyPets pets={pets} change={setListingStatus} />
      </PageGrid>
    </PageTransition>
  );
}
