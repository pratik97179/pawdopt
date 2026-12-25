"use client";

import { useRef, useState, type ReactNode } from "react";
import type { PetArea } from "@/application/ports/PetAreaRepository";
import type { MatchSelection } from "@/domain/matching/criteria";
import { setLead } from "@/ui/pets/LeadPhoto/lead";
import type { DeckCardData } from "@/ui/pets/MatchDeck/deckCard.utils";
import { isCalm } from "@/ui/system/foundations/motion/calm";
import { browseHref } from "../browseHref";
import type { useDeck } from "../useDeck";
import { Cabinet } from "./Cabinet";
import styles from "./DiscoverStage.module.css";
import { Flight, type Leaving } from "./Flight";
import { PetHolder } from "./PetHolder";
import { PetName } from "./PetName";
import { SeeBox } from "./SeeBox";
import { StageAnswers } from "./StageAnswers";
import { EmptyRug, EmptyWords } from "./StageEmpty";
import { StageLayout } from "./StageLayout";
import { BlankName, BlankPet } from "./StageSkeleton";
import { StampPile } from "./StampPile";

/**
 * Discover on a large screen: one pet at a time on the rug between the adopter's answers and the
 * pet's name, with the hearted ones collected as stamps below.
 * @param deck the answers, the pets that fit and the moves
 * @param heading the page's heading
 * @param status the live count, announced when it changes
 * @param locating whether the adopter's position is still being looked up
 * @param areas neighbourhoods with pets waiting, for the map
 */
export function DiscoverStage({
  deck: { answers, saved, shown, error, busy, change, pass, keep, callBack },
  heading,
  status,
  locating,
  areas,
}: Readonly<{
  deck: ReturnType<typeof useDeck>;
  heading: ReactNode;
  status: ReactNode;
  locating: boolean;
  areas: readonly PetArea[];
}>) {
  const [leaving, setLeaving] = useState<readonly Leaving[]>([]);
  const [moved, setMoved] = useState(false);
  const [said, setSaid] = useState("");
  const rug = useRef<HTMLDivElement>(null);
  const pile = useRef<HTMLDivElement>(null);
  const pet = shown.cards[0];
  const flying = new Set(
    leaving.flatMap(({ pet: one, to }) => (to === "pile" ? [one.id] : [])),
  );

  const leave = (one: DeckCardData, to: Leaving["to"]) => {
    if (!isCalm()) setLeaving((list) => [...list, { pet: one, to }]);
    setMoved(true);
    const next = shown.cards[1]?.announce ?? "";
    if (to === "pile") {
      setSaid(`${one.name} is hearted. ${next}`);
      keep(one);
    } else {
      setSaid(next);
      pass(one.id);
    }
  };

  const again = (one: DeckCardData) => {
    setMoved(true);
    setSaid(one.announce);
    callBack(one);
  };

  const empty = {
    hidden: shown.hidden,
    loosen: shown.loosen,
    onLoosen: (selection: MatchSelection) => change(selection),
  };

  return (
    <StageLayout
      busy={busy}
      answers={
        <>
          {heading}
          <StageAnswers
            value={answers}
            locating={locating}
            areas={areas}
            onValueChange={change}
          />
          {shown.count > 0 && <SeeBox count={shown.count} href={browseHref(saved)} />}
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          {status}
        </>
      }
      pet={
        <>
          {pet ? (
            <div key={pet.id} ref={rug} className={styles.stand} data-enters={moved || undefined}>
              <PetHolder pet={pet} leads />
            </div>
          ) : shown.count > 0 ? (
            <BlankPet />
          ) : (
            <EmptyRug passed={shown.hidden > 0} />
          )}
          {leaving.map((one) => (
            <Flight
              key={one.pet.id}
              leaving={one}
              pile={pile}
              onGone={() => setLeaving((list) => list.filter((left) => left !== one))}
            />
          ))}
          <p className={styles.said} role="status" aria-live="polite">
            {said}
          </p>
        </>
      }
      pile={
        <StampPile
          pets={shown.hearted.filter(({ id }) => !flying.has(id))}
          pileRef={pile}
          onCallBack={again}
        />
      }
      name={
        pet ? (
          <PetName
            pet={pet}
            onMeet={() => setLead(pet.id, "stage", rug.current)}
            onPass={() => leave(pet, "away")}
            onKeep={() => leave(pet, "pile")}
          />
        ) : shown.count > 0 ? (
          <BlankName />
        ) : (
          <EmptyWords {...empty} />
        )
      }
      corner={<Cabinet />}
    />
  );
}
