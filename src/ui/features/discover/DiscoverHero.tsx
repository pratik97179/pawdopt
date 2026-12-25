"use client";

import type { ReactNode } from "react";
import type { PetArea } from "@/application/ports/PetAreaRepository";
import {
  DEFAULT_RADIUS_KM,
  type MatchSelection,
} from "@/domain/matching/criteria";
import { LocationPicker } from "@/ui/features/location/LocationPicker";
import { countScope } from "@/ui/features/location/rangeText";
import { useLocateOnArrival } from "@/ui/features/location/useLocateOnArrival";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { MatchCount } from "@/ui/pets/MatchCount/MatchCount";
import { MatchDeck } from "@/ui/pets/MatchDeck/MatchDeck";
import { browseHref } from "./browseHref";
import type { Summary } from "./criteriaResult";
import styles from "./DiscoverHero.module.css";
import { HomeNote } from "./HomeNote";
import { DiscoverStage } from "./stage/DiscoverStage";
import { useDeck, type DeckMoves } from "./useDeck";

/**
 * Discover, one viewport tall. On a large screen it is the stage. On a smaller one it is the note
 * about the adopter's home with the location stuck to its edge, beside the deck; on a phone the
 * location moves up into the header. The stylesheet decides which shows, so neither flashes.
 * @param greeting the page's heading
 * @param initial answers to start from
 * @param summary count, place and pets for those answers
 * @param areas neighbourhoods with pets waiting, for the stage's map
 * @param moves server actions that save answers, pass on a pet and heart one
 */
export function DiscoverHero({
  greeting,
  initial,
  summary,
  areas,
  ...moves
}: Readonly<{
  greeting: ReactNode;
  initial: MatchSelection;
  summary: Summary;
  areas: readonly PetArea[];
}> &
  DeckMoves) {
  const deck = useDeck(initial, summary, moves);
  const { answers, saved, shown, error, busy, change, pass } = deck;
  const locating = useLocateOnArrival(Boolean(answers.place), (place) =>
    change({ place }),
  );
  const status = (
    <MatchCount
      count={shown.count}
      scope={countScope(shown.place, shown.radiusKm)}
    />
  );

  return (
    <>
      <div className={styles.large}>
        <DiscoverStage
          deck={deck}
          heading={greeting}
          status={status}
          locating={locating}
          areas={areas}
        />
      </div>
      <div className={styles.small}>
        <PageGrid layout="5/7" as="section" fill>
          <div className={styles.intro}>
            {greeting}
            <div className={styles.place}>
              <LocationPicker
                place={answers.place ?? null}
                radiusKm={answers.radiusKm ?? DEFAULT_RADIUS_KM}
                locating={locating}
                onChange={change}
              />
            </div>
            <HomeNote
              value={answers}
              onValueChange={change}
              count={shown.count}
              href={browseHref(saved)}
              status={status}
            />
            {error ? (
              <p className="text-body" role="alert">
                {error}
              </p>
            ) : null}
          </div>
          <MatchDeck
            cards={shown.cards}
            count={shown.count}
            hidden={shown.hidden}
            loosen={shown.loosen}
            busy={busy}
            onDismiss={pass}
            onLoosen={change}
          />
        </PageGrid>
      </div>
    </>
  );
}
