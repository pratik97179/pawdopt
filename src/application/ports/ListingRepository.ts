import type { PetStatus } from "@/domain/pet/Pet";
import type { PetListing } from "../dto/petListing";
import type { PetPhoto } from "./PetRepository";

export type NewListing = Omit<PetListing, "area"> &
  Readonly<{ ownerId: string; photos: readonly PetPhoto[] }>;

/** A pet as its owner sees it, whatever its status. */
export type OwnListing = Readonly<{
  id: string;
  name: string;
  breed: string;
  ageMonths: number | null;
  status: PetStatus;
  waitingDays: number;
  photo: Readonly<{ pathBase: string; alt: string }> | null;
}>;

export interface ListingRepository {
  /**
   * Stores a pet with its photos, open to adopters from now on.
   * @returns the new pet's id
   */
  create(listing: NewListing): Promise<string>;
  /** Every pet a member has listed, newest first. */
  ownedBy(ownerId: string): Promise<readonly OwnListing[]>;
  /**
   * Moves one of a member's own pets to another status.
   * @returns false when the member has no such pet
   */
  setStatus(ownerId: string, petId: string, status: PetStatus): Promise<boolean>;
}
