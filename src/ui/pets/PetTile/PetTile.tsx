"use client";

import { FlipCard } from "@/ui/pets/FlipCard/FlipCard";
import type { LeadSpot } from "@/ui/pets/LeadPhoto/lead";
import type { PetCardData } from "@/ui/pets/petCard";
import { PetPrint } from "@/ui/pets/PetPrint/PetPrint";
import { pinTones } from "@/ui/system/primitives/Pin/Pin";
import styles from "./PetTile.module.css";

export type PetTileData = PetCardData & Readonly<{ age: string | null; reserved: boolean }>;

const LONG_WAIT_DAYS = 100;

const TURNS = [-0.6, 1.3, -0.7, 1.9, -2, 0.8, 1.5, -1.2, 0.5] as const;
const PIN_SHIFTS = [0, 5, -6, 3, -3] as const;

const cycle = <T,>(list: readonly T[], at: number) => list[at % list.length]!;

/**
 * A pet pinned to the board as a photo card that turns over: picture, name, age and
 * distance on the front, details and a link to its page on the back. Reserved pets, and pets waiting 100+ days, carry a paper label.
 * @param pet card content
 * @param index place in its row or grid, which sets the tilt and the pin
 * @param spot which part of the page the card is in, so its photo can lead into the pet's page
 * @param priority load the photo eagerly for cards above the fold
 * @param sizes the photo's rendered width hint for responsive images
 */
export function PetTile({
  pet,
  index,
  spot,
  priority = false,
  sizes = "(min-width: 64rem) 22vw, (min-width: 48rem) 30vw, 46vw",
}: Readonly<{
  pet: PetTileData;
  index: number;
  spot: LeadSpot;
  priority?: boolean;
  sizes?: string;
}>) {
  const flag = pet.reserved
    ? "Reserved"
    : pet.waitingDays >= LONG_WAIT_DAYS
      ? `${pet.waitingDays} days waiting`
      : undefined;
  const tilt = cycle(TURNS, index);
  const pin = { tone: cycle(pinTones, index * 3 + 1), shift: cycle(PIN_SHIFTS, index) };
  return (
    <FlipCard
      pet={pet}
      spot={spot}
      tilt={tilt}
      pin={pin}
      face={(loose) => (
        <PetPrint
          pet={pet}
          spot={loose ? undefined : spot}
          sizes={sizes}
          priority={priority}
          turn={loose ? 0 : tilt}
          pin={loose ? undefined : pin.tone}
          pinShift={pin.shift}
          flag={flag}
        >
          <span className={styles.name}>{pet.name}</span>
          <span className={styles.meta}>
            {[pet.age, pet.distanceShort].filter(Boolean).join(" · ")}
          </span>
        </PetPrint>
      )}
    />
  );
}
