"use client";

import type { CSSProperties, ReactNode } from "react";
import type { PetPhoto } from "@/application/ports/PetRepository";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import type { Species } from "@/domain/pet/Pet";
import { useCoat } from "@/ui/features/discover/stage/coat";
import { leadName } from "@/ui/pets/LeadPhoto/LeadPhoto";
import { useLead } from "@/ui/pets/LeadPhoto/lead";
import { SharedTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { AnimalPiece } from "./AnimalPiece";
import styles from "./HeldFrame.module.css";

/** The cat or dog behind the frame. Both frame and animal are drawn 320 units wide. */
export function StickerPet({
  species,
  fur,
  children,
}: Readonly<{ species: Species; fur: string; children: ReactNode }>) {
  const cat = species === "cat";
  return (
    <div className={styles.held} style={{ "--fur": fur } as CSSProperties}>
      <AnimalPiece name={`tail-${species}`} top={cat} className={styles.tail} x={-62} y={186} width={80} height={130} />
      <AnimalPiece name={`head-${species}`} top x={60} y={-108} width={200} height={124} />
      <div className={styles.frame}>{children}</div>
      <AnimalPiece name="paw" top pale={cat} x={34} y={-26} width={60} height={58} />
      <AnimalPiece name="paw" top pale={cat} x={226} y={-26} width={60} height={58} />
      <AnimalPiece name="foot" top x={56} y={298} width={80} height={48} />
      <AnimalPiece name="foot" top x={184} y={298} width={80} height={48} />
    </div>
  );
}

/**
 * The pet's photo in the frame, or a paw print until there is one, with an answer laid over it when asked.
 * @param cover whether this is the first photo, which grows out of the one the viewer opened
 * @param onOpen opens the photo full screen
 * @param children the answer, if one is asked for
 */
export function HeldFrame({
  pet,
  photo,
  cover,
  onOpen,
  children,
}: Readonly<{
  pet: Readonly<{ id: string; name: string; species: Species }>;
  photo: PetPhoto | undefined;
  cover: boolean;
  onOpen: () => void;
  children?: ReactNode;
}>) {
  const lead = useLead();
  const { coat, read } = useCoat(pet.species, pet.id);
  const waiting = cover && lead?.petId === pet.id ? `url("${lead.src}") center / cover` : undefined;
  return (
    <StickerPet species={pet.species} fur={coat}>
      {photo ? (
        <button
          type="button"
          className={styles.photo}
          aria-label={`View photo: ${photo.alt}`}
          inert={Boolean(children)}
          onClick={onOpen}
        >
          <SharedTransition name={cover ? leadName(pet.id) : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already stored at the sizes shown, and its pixels are read */}
            <img
              key={photo.pathBase}
              ref={cover ? read : undefined}
              src={photoVariantPath(photo.pathBase, 800)}
              srcSet={`${photoVariantPath(photo.pathBase, 800)} 1x, ${photoVariantPath(photo.pathBase, 1600)} 3x`}
              alt={photo.alt}
              style={{ background: waiting }}
              draggable={false}
              onLoad={(event) => cover && read(event.currentTarget)}
            />
          </SharedTransition>
        </button>
      ) : (
        <p className={styles.none}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a fixed drawing */}
          <img src="/walk/pawprint.webp" alt="" />
          No photo yet
        </p>
      )}
      {children}
    </StickerPet>
  );
}
