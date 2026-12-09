import { sql } from "drizzle-orm";
import type { Transaction } from "../connection";
import { shelterMembers, shelters } from "../schema";
import { seedId } from "./ids";
import type { LocalityName } from "./localities";
import type { TestUserKey } from "./users";

type ShelterSeed = {
  slug: string;
  name: string;
  status: "verified" | "pending";
  locality: LocalityName;
  address: string;
  lat: number;
  lng: number;
  about: string;
  owner?: TestUserKey;
};

export const SHELTERS = [
  {
    slug: "riverside-paws",
    name: "Riverside Paws Rescue",
    status: "verified",
    locality: "Indiranagar",
    address: "14, 12th Main, Indiranagar, Bengaluru 560038",
    lat: 12.9702,
    lng: 77.6448,
    about:
      "A foster-first rescue. Every dog and cat lives in a home before listing.",
    owner: "staff",
  },
  {
    slug: "whisker-house",
    name: "Whisker House Collective",
    status: "verified",
    locality: "Koramangala",
    address: "221, 5th Block, Koramangala, Bengaluru 560095",
    lat: 12.9341,
    lng: 77.6192,
    about: "Volunteers rehoming street cats and the dogs who tolerate them.",
  },
  {
    slug: "second-spring",
    name: "Second Spring Animal Trust",
    status: "verified",
    locality: "Jayanagar",
    address: "8, 4th T Block, Jayanagar, Bengaluru 560041",
    lat: 12.9279,
    lng: 77.5871,
    about: "A shelter for older animals and those who have waited longest.",
  },
  {
    slug: "hebbal-strays-haven",
    name: "Hebbal Strays Haven",
    status: "pending",
    locality: "Hebbal",
    address: "3, Kempapura Main Road, Hebbal, Bengaluru 560024",
    lat: 13.0412,
    lng: 77.5921,
    about: "A new neighbourhood shelter waiting for verification.",
    owner: "pending",
  },
] as const satisfies readonly ShelterSeed[];

export type ShelterSlug = (typeof SHELTERS)[number]["slug"];

/**
 * Inserts the shelters and the memberships of their test owners.
 * @param tx seed transaction
 * @param localityIds locality id by name
 * @param userIds user id by test account
 * @param now seeding time
 * @returns shelter id by slug
 */
export async function seedShelters(
  tx: Transaction,
  localityIds: Map<LocalityName, string>,
  userIds: Record<TestUserKey, string>,
  now: Date,
): Promise<Map<ShelterSlug, string>> {
  const rows = SHELTERS.map((shelter: ShelterSeed, i) => ({
    id: seedId("shelter", shelter.slug),
    slug: shelter.slug,
    name: shelter.name,
    status: shelter.status,
    localityId: localityIds.get(shelter.locality)!,
    address: shelter.address,
    lat: shelter.lat,
    lng: shelter.lng,
    about: shelter.about,
    registrationNo: `DEMO-KA-${String(i + 1).padStart(4, "0")}`,
    phone: `+91 80 0000 000${i + 1}`,
    email: `hello@${shelter.slug}.example.org`,
    hours: "Tue–Sun, 10:00–18:00",
    verifiedAt: shelter.status === "verified" ? now : null,
  }));

  const saved = await tx
    .insert(shelters)
    .values(rows)
    .onConflictDoUpdate({
      target: shelters.slug,
      set: { slug: sql`excluded.slug` },
    })
    .returning({ id: shelters.id, slug: shelters.slug });
  const ids = new Map(saved.map((row) => [row.slug as ShelterSlug, row.id]));

  const members = SHELTERS.flatMap((shelter) =>
    "owner" in shelter
      ? [
          {
            shelterId: ids.get(shelter.slug)!,
            userId: userIds[shelter.owner],
            memberRole: "owner" as const,
          },
        ]
      : [],
  );
  await tx.insert(shelterMembers).values(members).onConflictDoNothing();

  return ids;
}
