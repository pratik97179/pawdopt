"use client";

import type { DeckCardData } from "@/ui/pets/MatchDeck/deckCard.utils";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { LeadPhoto } from "@/ui/pets/LeadPhoto/LeadPhoto";
import { Sticker } from "@/ui/system/primitives/Sticker/Sticker";
import { useCoat } from "./coat";
import { Doodle } from "./Doodle";
import styles from "./PetHolder.module.css";
import { PetTail } from "./PetTail";
import { units } from "./units";

const PHOTO_HEIGHT = 320;
const HEAD_ROOM = 94;
/** Photos narrower or wider than this are cropped, so the tail keeps clear of the answers. */
const NARROWEST = 0.78;
const WIDEST = 1.25;

/** A hand-drawn rectangle. */
const outline = (w: number, h: number) =>
  `M10 3C${w * 0.3} -2 ${w * 0.7} 5 ${w - 9} 1C${w - 1} 1 ${w + 1} 5 ${w} 12C${w - 4} ${h * 0.35} ${w + 3} ${h * 0.7} ${w - 1} ${h - 10}C${w - 1} ${h - 2} ${w - 5} ${h} ${w - 12} ${h - 1}C${w * 0.7} ${h + 3} ${w * 0.3} ${h - 3} 10 ${h}C2 ${h} -1 ${h - 4} 1 ${h - 12}C4 ${h * 0.7} -3 ${h * 0.3} 1 11C1 5 4 3 10 3Z`;

function Eye({ x }: Readonly<{ x: number }>) {
  return (
    <>
      <ellipse className={styles.light} cx={x} cy="84" rx="12" ry="13.5" strokeWidth="4" />
      <ellipse className={styles.pupil} cx={x} cy="87" rx="6.5" ry="8.5" />
      <circle className={styles.glint} cx={x - 2} cy="83" r="2.6" />
    </>
  );
}

function CatHead() {
  return (
    <>
      <path className={styles.fur} d="M36 120C26 86 26 44 38 16c20 6 36 20 46 34 10-3 22-3 32 0 10-14 26-28 46-34 12 28 12 70 2 104z" />
      <path className={styles.inner} d="M43 56c-2-12-1-20 2-26 10 5 16 11 22 18zM157 56c2-12 1-20-2-26-10 5-16 11-22 18z" />
      <path d="M100 54v16M86 56l2 12M114 56l-2 12" />
    </>
  );
}

function DogHead() {
  return (
    <>
      <path className={styles.fur} d="M34 124C24 66 50 24 100 24s76 42 66 100z" />
      <path className={styles.fur} d="M52 38C28 18 2 38 4 78c1 24 22 30 34 12 6-18 8-36 14-52zM148 38c24-20 50 0 48 40-1 24-22 30-34 12-6-18-8-36-14-52z" />
    </>
  );
}

/**
 * A doodled cat or dog standing behind the pet's own photo, whatever shape it was taken in. Every photo
 * is the same height. A pet without a photo is a sticker on the bare print.
 * @param pet whose photo it holds
 * @param leads lets the photo grow into the pet's page
 */
export function PetHolder({ pet, leads = false }: Readonly<{ pet: DeckCardData; leads?: boolean }>) {
  const { coat, dark, read } = useCoat(pet.species, pet.id);
  const cat = pet.species === "cat";
  const ratio = Math.min(WIDEST, Math.max(NARROWEST, pet.photo?.ratio ?? 1));
  const width = Math.round(PHOTO_HEIGHT * ratio);
  const shape = outline(width, PHOTO_HEIGHT);
  const clip = `holder-${pet.id}${leads ? "" : "-leaving"}`;
  const paw = (x: number) => (
    <Doodle width={60} height={58} x={x} y={HEAD_ROOM - 26}>
      <path className={cat ? styles.light : styles.fur} d="M6 30C4 10 16 4 30 4s26 6 24 26c-1 16-10 24-24 24S7 46 6 30z" />
      <path className={cat ? undefined : styles.toes} strokeWidth="4" d="M22 40v12M38 40v12" />
    </Doodle>
  );
  const foot = (x: number) => (
    <Doodle width={80} height={48} x={x} y={HEAD_ROOM + PHOTO_HEIGHT - 18}>
      <path className={styles.fur} d="M6 24C6 8 22 4 40 4s34 4 34 20-16 20-34 20S6 40 6 24z" />
      <path className={styles.toes} strokeWidth="4" d="M30 32v10M50 32v10" />
    </Doodle>
  );
  const photo = pet.photo && (
    // eslint-disable-next-line @next/next/no-img-element -- already stored at the sizes shown, and its pixels are read
    <img
      ref={read}
      data-lead
      className={styles.photo}
      style={{ clipPath: `url(#${clip})` }}
      src={photoVariantPath(pet.photo.pathBase, 800)}
      alt={pet.photo.alt}
      loading="lazy"
      draggable={false}
      onLoad={(event) => read(event.currentTarget)}
    />
  );

  return (
    <div
      className={styles.holder}
      data-dark={dark || undefined}
      style={{ width: units(width), color: coat }}
    >
      <Doodle width={200} height={130} x={width / 2 - 100} y={-14}>
        {cat ? <CatHead /> : <DogHead />}
        <Eye x={74} />
        <Eye x={126} />
      </Doodle>
      <PetTail species={pet.species} x={0} y={HEAD_ROOM + PHOTO_HEIGHT - 62} />
      <div className={styles.print} style={{ top: units(HEAD_ROOM), height: units(PHOTO_HEIGHT) }}>
        <svg className={styles.sheet} viewBox={`0 0 ${width} ${PHOTO_HEIGHT}`} aria-hidden="true">
          <clipPath id={clip} clipPathUnits="objectBoundingBox">
            <path d={shape} transform={`scale(${1 / width} ${1 / PHOTO_HEIGHT})`} />
          </clipPath>
          <path className={styles.edge} d={shape} />
        </svg>
        {photo ? (
          leads ? (
            <LeadPhoto petId={pet.id} spot="stage">
              {photo}
            </LeadPhoto>
          ) : (
            photo
          )
        ) : (
          <Sticker name={pet.species} sizes="30rem" />
        )}
        <svg className={styles.sheet} viewBox={`0 0 ${width} ${PHOTO_HEIGHT}`} aria-hidden="true">
          <path className={styles.frame} d={shape} />
        </svg>
      </div>
      {paw(width / 2 - 126)}
      {paw(width / 2 + 66)}
      {foot(width / 2 - 104)}
      {foot(width / 2 + 24)}
    </div>
  );
}
