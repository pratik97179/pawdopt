"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import type { OwnListing } from "@/application/ports/ListingRepository";
import type { OwnerStatus } from "@/application/use-cases/listing/ChangeListingStatus";
import type { PetStatus } from "@/domain/pet/Pet";
import { photoVariantPath } from "@/domain/pet/PhotoVariants";
import { toast } from "@/ui/system/compositions/Toaster/toast";
import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { Action } from "@/ui/system/primitives/Action/Action";
import styles from "./MyPets.module.css";

export type StatusChange = (
  petId: string,
  status: OwnerStatus,
) => Promise<Readonly<{ ok: boolean; message?: string }>>;

const FAILED = "That didn't save. Check your connection and try again.";

const STATUS: Readonly<Record<PetStatus, string>> = {
  draft: "Not listed",
  available: "Looking for a home",
  reserved: "Meeting a family",
  adopted: "Found a home",
  archived: "Taken down",
};

/** A pet in these has no page to open. */
const HIDDEN: ReadonlySet<PetStatus> = new Set(["draft", "archived"]);

const LIST_AGAIN = [{ status: "available", label: "List again" }] as const;
const CLOSE = [
  { status: "adopted", label: "Found a home" },
  { status: "archived", label: "Take down" },
] as const;

const choicesFor = (status: PetStatus) =>
  status === "available" || status === "reserved" ? CLOSE : LIST_AGAIN;

function OwnPet({
  pet,
  change,
}: Readonly<{ pet: OwnListing; change: StatusChange }>) {
  const [status, setStatus] = useState(pet.status);
  const [saving, start] = useTransition();

  const moveTo = (next: OwnerStatus) =>
    !saving &&
    start(async () => {
      const result = await change(pet.id, next).catch(() => null);
      if (result?.ok) setStatus(next);
      else toast(result?.message ?? FAILED);
    });

  const print = (
    <>
        <span className={styles.photo}>
          {pet.photo ? (
            <Image
              src={photoVariantPath(pet.photo.pathBase, 800)}
              alt={pet.photo.alt}
              fill
              sizes="(width >= 47.5rem) 15rem, 45vw"
            />
          ) : (
            <Icon name="paw" size={32} />
          )}
        </span>
        <b>{pet.name}</b>
        <span className={styles.breed}>{pet.breed}</span>
    </>
  );

  return (
    <li className={styles.pet} data-status={status} aria-busy={saving || undefined}>
      {HIDDEN.has(status) ? (
        <div className={styles.print}>{print}</div>
      ) : (
        <Link href={`/pets/${pet.id}`} className={styles.print}>
          {print}
        </Link>
      )}
      <p className={styles.status}>{STATUS[status]}</p>
      <div className={styles.choices}>
        {choicesFor(status).map((choice) => (
          <Action
            key={choice.status}
            emphasis="secondary"
            size="small"
            aria-label={`${choice.label}: ${pet.name}`}
            onClick={() => moveTo(choice.status)}
          >
            {choice.label}
          </Action>
        ))}
      </div>
    </li>
  );
}

/**
 * The member's own pets as prints, each with where it stands and what can
 * change. Nothing is deleted, so every change can be undone here.
 * @param pets the member's pets, newest first
 * @param change moves one pet to another status
 */
export function MyPets({
  pets,
  change,
}: Readonly<{ pets: readonly OwnListing[]; change: StatusChange }>) {
  return (
    <ul className={styles.pets}>
      {pets.map((pet) => (
        <OwnPet key={pet.id} pet={pet} change={change} />
      ))}
    </ul>
  );
}
