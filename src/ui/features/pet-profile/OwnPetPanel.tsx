import type { PetProfile } from "@/application/ports/PetRepository";
import { MobileActionBar } from "@/ui/features/layout/MobileActionBar";
import { StickyPanel } from "@/ui/features/layout/StickyPanel";
import { Action } from "@/ui/system/primitives/Action/Action";
import styles from "./ApplyPanel.module.css";

/** Stands in for the apply panel when the viewer listed this pet. */
export function OwnPetPanel({ pet }: Readonly<{ pet: PetProfile }>) {
  const manage = (
    <Action href="/my-pets" size="large" fit="fill">
      Go to My pets
    </Action>
  );
  return (
    <>
      <StickyPanel label={`Your listing for ${pet.name}`}>
        <h2 className={styles.title}>You listed {pet.name}</h2>
        {manage}
      </StickyPanel>
      <MobileActionBar label="Your listing">
        <div className={styles.barAction}>{manage}</div>
      </MobileActionBar>
    </>
  );
}
