import type { PetProfile } from "@/application/ports/PetRepository";
import { ageLabel } from "@/ui/pets/MatchDeck/deckCard.utils";
import { WAITING_PILL_DAYS } from "@/ui/pets/petCard";

/** Green suits a home, brown is not known yet, red asks something of it. */
export type Tone = "suits" | "unsure" | "asks";
export type Fact = Readonly<{ title: string; detail: string; tone: Tone }>;

const ENERGY = ["Very low", "Low", "Medium", "High", "Very high"];
const BRUSHING = { low: "Rarely", weekly: "Weekly", high: "Most days" } as const;
const SEX = {
  female: { label: "Female", fixed: "spayed", object: "her", possessive: "Her" },
  male: { label: "Male", fixed: "neutered", object: "him", possessive: "His" },
  mixed: { label: "Mixed", fixed: "neutered", object: "them", possessive: "Their" },
} as const;

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Whole hours as "4 hours", less than one in minutes. */
function duration(hours: number): string {
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  return hours === 1 ? "1 hour" : `${hours} hours`;
}

function companion(who: string, answer: PetProfile["goodWithKids"]): Fact {
  if (answer === "yes")
    return { title: `Good with ${who}`, detail: "owner has seen it", tone: "suits" };
  if (answer === "no")
    return { title: `Not for ${who}`, detail: "needs a home without", tone: "asks" };
  return { title: `Unsure with ${who}`, detail: "not tested yet", tone: "unsure" };
}

/** Who and where the pet can live with. */
export function homeLife(pet: PetProfile): readonly Fact[] {
  return [
    companion("kids", pet.goodWithKids),
    companion("cats", pet.goodWithCats),
    {
      title: pet.flatFriendly ? "Happy in flats" : "Needs a house",
      detail: pet.houseTrained ? "house-trained" : "still learning house rules",
      tone: pet.flatFriendly ? "suits" : "asks",
    },
  ];
}

/** What each day with the pet takes. */
export function dailyCare(pet: PetProfile): readonly Fact[] {
  return [
    pet.exerciseHours > 0
      ? { title: duration(pet.exerciseHours), detail: "play a day", tone: "asks" }
      : { title: "Little", detail: "play needed", tone: "asks" },
    pet.maxAloneHours > 0
      ? { title: duration(pet.maxAloneHours), detail: "alone at most", tone: "asks" }
      : { title: "Never", detail: "left alone", tone: "asks" },
    { title: BRUSHING[pet.grooming], detail: "brushing", tone: "asks" },
    { title: ENERGY[pet.energy - 1] ?? "Medium", detail: "energy", tone: "asks" },
  ];
}

/** Whether a vet has seen the pet, what was done, and its sex and weight. */
export function health(pet: PetProfile) {
  const done = [
    pet.vaccinated ? "vaccinated" : null,
    pet.microchipped ? "chipped" : null,
    pet.neutered ? SEX[pet.sex].fixed : null,
  ].filter((item) => item !== null);
  return {
    title: pet.vaccinated ? "Health checked" : "Check pending",
    tone: pet.vaccinated ? ("suits" as const) : ("asks" as const),
    lines: [
      done.length > 0 ? sentence(done.join(", ")) : `Ask ${pet.owner.name} for details`,
      `${SEX[pet.sex].label}, ${pet.weightKg} kg`,
    ],
  };
}

function status(pet: PetProfile, own: boolean): string | null {
  const { object } = SEX[pet.sex];
  if (own) return `You listed ${object}`;
  if (pet.status === "reserved") return `Another family is meeting ${object}`;
  if (pet.status === "adopted") return "Found a home";
  return null;
}

function sign(pet: PetProfile, own: boolean) {
  if (own) return { label: "Go to My pets", href: "/my-pets" };
  if (pet.status === "reserved") return { label: "Reserved", href: null };
  if (pet.status === "adopted") return { label: "Adopted", href: null };
  return { label: "Apply to adopt", href: `/pets/${pet.id}/apply` };
}

function ownerLine({ owner, area, sex }: PetProfile): string {
  const did = owner.isFoster ? "fosters" : "listed";
  const homes =
    owner.rehomed > 0
      ? ` and has found homes for ${owner.rehomed} ${owner.rehomed === 1 ? "pet" : "pets"} here`
      : "";
  return `${did} ${SEX[sex].object} in ${area.name}${homes}`;
}

/**
 * Everything the pet's page says, in words. Holds no more about the owner than the page shows.
 * @param pet the profile
 * @param fitReasons why it suits the viewer's saved answers; empty when it does not
 * @param own whether the viewer listed it
 */
export function petPage(pet: PetProfile, fitReasons: readonly string[], own: boolean) {
  const near = fitReasons.find((reason) => reason.endsWith("km away"));
  const looking = pet.status !== "reserved" && pet.status !== "adopted";
  return {
    id: pet.id,
    name: pet.name,
    species: pet.species,
    photos: pet.photos,
    possessive: SEX[pet.sex].possessive,
    kind: pet.ageMonths === null ? pet.breed : `${pet.breed}, ${ageLabel(pet.ageMonths)}`,
    status: status(pet, own),
    sign: sign(pet, own),
    story: pet.story.split(/\n{2,}/).filter((paragraph) => paragraph.trim()),
    owner: { name: pet.owner.name, line: ownerLine(pet), bio: pet.owner.bio },
    waiting:
      looking && pet.waitingDays >= WAITING_PILL_DAYS ? `${pet.waitingDays} days waiting` : null,
    fits: fitReasons.length > 0 ? `Fits your home${near ? `, ${near}` : ""}` : null,
    homeLife: homeLife(pet),
    dailyCare: dailyCare(pet),
    health: health(pet),
  };
}

export type PetPage = ReturnType<typeof petPage>;
export type Topic = "story" | "home" | "care" | "health";
