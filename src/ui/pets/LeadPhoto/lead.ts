import { useSyncExternalStore } from "react";
import type { Species } from "@/domain/pet/Pet";

/** Where on a page a pet's photo was opened from; one pet can show in several. */
export type LeadSpot = "list" | "shelf" | "deck" | "stage";

export type Lead = Readonly<{
  petId: string;
  spot: LeadSpot;
  /** The picture already on screen, so the next page can show it at once. */
  src: string;
}>;

let lead: Lead | null = null;
let species: Species | null = null;
const listeners = new Set<() => void>();

/**
 * Remembers the photo the viewer opened, so it can lead into the pet's page and back.
 * A sticker is not the pet's photo, so opening one leads nothing in.
 * @param pet the opened pet
 * @param spot where its photo was
 * @param from an element holding the photo, marked `data-lead`, or the photo itself
 */
export function setLead(
  pet: Readonly<{ id: string; species: Species }>,
  spot: LeadSpot,
  from: Element | null,
) {
  const image =
    from instanceof HTMLImageElement ? from : from?.querySelector<HTMLImageElement>("img[data-lead]");
  species = pet.species;
  lead = image ? { petId: pet.id, spot, src: image.currentSrc || image.src } : null;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** @returns the photo the viewer last opened, if any */
export function useLead(): Lead | null {
  return useSyncExternalStore(
    subscribe,
    () => lead,
    () => null,
  );
}

/** @returns whether the pet the viewer last opened is a cat or a dog, if any */
export function useLeadSpecies(): Species | null {
  return useSyncExternalStore(
    subscribe,
    () => species,
    () => null,
  );
}
