"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { Lightbox } from "@/ui/system/compositions/Lightbox/Lightbox";
import { WalkName } from "./WalkName";
import { HeldFrame } from "./HeldFrame";
import { PetNote } from "./PetNote";
import { PetScene, SceneTop, SceneWords } from "./PetScene";
import type { PetPage, Topic } from "./profileCopy";
import { ShareButton } from "./ShareButton";
import actions from "./StageActions.module.css";
import { BackArrow } from "./StageIcons";
import { StageSign } from "./StageSign";
import styles from "./PetStage.module.css";

type Thing = Readonly<{ topic: Topic; drawing: string; label: string }>;

/** What stands on the grass, each one a question the pet can answer. */
const things = ({ possessive, species }: PetPage): readonly Thing[] => [
  { topic: "story", drawing: "letter", label: `${possessive} story` },
  { topic: "home", drawing: "kids", label: "Home life" },
  { topic: "care", drawing: species === "cat" ? "yarn" : "ball", label: "Daily care" },
  { topic: "health", drawing: "bag", label: "Health" },
];

/**
 * A pet's page. At rest it says only who the pet is; the pet holds its photo, and swaps it for one
 * answer at a time when a thing on the grass is pressed. Nothing else moves.
 */
export function PetStage({ page }: Readonly<{ page: PetPage }>) {
  const noteId = useId();
  const [asked, setAsked] = useState<Topic | null>(null);
  const [shown, setShown] = useState(0);
  const [openAt, setOpenAt] = useState<number | null>(null);
  const { photos } = page;
  const next = (shown + 1) % Math.max(1, photos.length);
  const choices = things(page);
  const answer = choices.find(({ topic }) => topic === asked);

  useEffect(() => {
    if (!asked) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setAsked(null);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [asked]);

  return (
    <PetScene sign={<StageSign href={page.sign.href}>{page.sign.label}</StageSign>}>
      <SceneTop>
        <Link href="/pets" className={actions.action}>
          <BackArrow />
          <span className="cutout">All pets</span>
        </Link>
        <ShareButton title={`Meet ${page.name} on Pawdopt`} />
      </SceneTop>
      <SceneWords>
        <WalkName name={page.name} />
        <p className={styles.kind}>{page.kind}</p>
        {page.status && <p className={styles.status}>{page.status}</p>}
      </SceneWords>
      {photos.length > 1 && (
        <button
          type="button"
          className={styles.next}
          aria-label={`Show the next photo of ${page.name}`}
          onClick={() => {
            setAsked(null);
            setShown(next);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- already stored at the size shown */}
          <img src={photoVariantPath(photos[next]!.pathBase, 320)} alt="" />
        </button>
      )}
      <div className={styles.pet} data-below-status={page.status ? "" : undefined}>
        <HeldFrame pet={page} photo={photos[shown]} cover={shown === 0} onOpen={() => setOpenAt(shown)}>
          {answer && <PetNote key={answer.topic} id={noteId} topic={answer.topic} label={answer.label} page={page} />}
        </HeldFrame>
      </div>
      <ul className={styles.things}>
        {choices.map(({ topic, drawing, label }) => (
          <li key={topic}>
            <button
              type="button"
              className={styles.thing}
              aria-expanded={asked === topic}
              aria-controls={asked === topic ? noteId : undefined}
              onClick={() => setAsked(asked === topic ? null : topic)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a fixed drawing */}
              <img src={`/walk/${drawing}.webp`} alt="" />
              <span className="cutout">{label}</span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox
        photos={photos.map(({ pathBase, alt }) => ({ src: photoVariantPath(pathBase, 1600), alt }))}
        index={openAt}
        onIndexChange={setOpenAt}
      />
    </PetScene>
  );
}
