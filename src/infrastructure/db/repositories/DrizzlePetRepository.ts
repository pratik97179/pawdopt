import { and, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import type {
  BrowseCandidate,
  BrowseFilters,
  MatchCandidate,
  PetRepository,
} from "@/application/ports/PetRepository";
import type { GeoPoint } from "@/domain/geo/haversine";
import type { MatchCriteria } from "@/domain/matching/criteria";
import {
  ALONE_HOURS_FEW,
  ALONE_HOURS_MOST_OF_DAY,
} from "@/domain/matching/specifications";
import type { Database } from "../connection";
import { petPhotos, pets, shelters } from "../schema";

const MONTHS_PER_YEAR = 12;

/** Great-circle distance in km between the shelter and a point, as SQL. */
function distanceKmSql(lat: number, lng: number): SQL<number> {
  return sql<number>`(2 * 6371 * asin(least(1, sqrt(
    power(sin(radians(${shelters.lat} - ${lat}::float8) / 2), 2) +
    cos(radians(${lat}::float8)) * cos(radians(${shelters.lat})) *
    power(sin(radians(${shelters.lng} - ${lng}::float8) / 2), 2)
  ))))::float8`;
}

const waitingDaysSql = sql<number>`coalesce(floor(extract(epoch from (now() - ${pets.listedAt})) / 86400), 0)::int`;

/** Hard constraints that translate to column predicates. */
function constraints(criteria: MatchCriteria): SQL[] {
  const list: SQL[] = [eq(pets.status, "available")];
  if (criteria.home === "flat") list.push(eq(pets.flatFriendly, true));
  if (criteria.household === "kids") list.push(eq(pets.goodWithKids, "yes"));
  if (criteria.household === "cat") list.push(eq(pets.goodWithCats, "yes"));
  if (criteria.household === "dog") list.push(eq(pets.goodWithDogs, "yes"));
  const minHours =
    criteria.away === "most_of_day" ? ALONE_HOURS_MOST_OF_DAY : ALONE_HOURS_FEW;
  list.push(sql`${pets.maxAloneHours} >= ${minHours}`);
  return list;
}

/** Column predicates for the browse filters. */
function browseConstraints(filters: BrowseFilters): SQL[] {
  const list: SQL[] = [
    inArray(
      pets.status,
      filters.includeReserved ? ["available", "reserved"] : ["available"],
    ),
  ];
  if (filters.species) list.push(eq(pets.species, filters.species));
  if (filters.size) list.push(eq(pets.size, filters.size));
  if (filters.sex) list.push(eq(pets.sex, filters.sex));
  if (filters.goodWithKids) list.push(eq(pets.goodWithKids, "yes"));
  if (filters.goodWithCats) list.push(eq(pets.goodWithCats, "yes"));
  if (filters.goodWithDogs) list.push(eq(pets.goodWithDogs, "yes"));
  if (filters.flatFriendly) list.push(eq(pets.flatFriendly, true));
  return list;
}

export class DrizzlePetRepository implements PetRepository {
  constructor(private readonly db: Database) {}

  async findMatches(
    criteria: MatchCriteria,
  ): Promise<readonly MatchCandidate[]> {
    const distance = distanceKmSql(criteria.origin.lat, criteria.origin.lng);
    const rows = await this.db
      .select({
        id: pets.id,
        name: pets.name,
        species: pets.species,
        breed: pets.breed,
        ageEstimateMonths: pets.ageEstimateMonths,
        birthDate: pets.birthDate,
        shelterName: shelters.name,
        flatFriendly: pets.flatFriendly,
        goodWithKids: pets.goodWithKids,
        goodWithCats: pets.goodWithCats,
        goodWithDogs: pets.goodWithDogs,
        maxAloneHours: pets.maxAloneHours,
        energy: pets.energy,
        waitingDays: waitingDaysSql,
        distanceKm: distance,
        photoBase: petPhotos.pathBase,
        photoAlt: petPhotos.alt,
      })
      .from(pets)
      .innerJoin(shelters, eq(shelters.id, pets.shelterId))
      .leftJoin(
        petPhotos,
        and(eq(petPhotos.petId, pets.id), eq(petPhotos.position, 0)),
      )
      .where(
        and(
          ...constraints(criteria),
          eq(shelters.status, "verified"),
          sql`${distance} <= ${criteria.radiusKm}`,
        ),
      )
      .orderBy(desc(waitingDaysSql), pets.id);

    return rows.map((row) => ({
      pet: {
        id: row.id,
        name: row.name,
        species: row.species,
        breed: row.breed,
        ageMonths: ageInMonths(row.ageEstimateMonths, row.birthDate),
        shelterName: row.shelterName,
        maxAloneHours: row.maxAloneHours,
        photo: row.photoBase
          ? { pathBase: row.photoBase, alt: row.photoAlt ?? row.name }
          : null,
      },
      traits: {
        flatFriendly: row.flatFriendly,
        goodWithKids: row.goodWithKids,
        goodWithCats: row.goodWithCats,
        goodWithDogs: row.goodWithDogs,
        maxAloneHours: row.maxAloneHours,
        energy: row.energy,
        waitingDays: row.waitingDays,
        distanceKm: row.distanceKm,
      },
    }));
  }

  async browse(
    filters: BrowseFilters,
    origin: GeoPoint,
  ): Promise<readonly BrowseCandidate[]> {
    const distance = distanceKmSql(origin.lat, origin.lng);
    const rows = await this.db
      .select({
        id: pets.id,
        name: pets.name,
        species: pets.species,
        breed: pets.breed,
        ageEstimateMonths: pets.ageEstimateMonths,
        birthDate: pets.birthDate,
        status: pets.status,
        shelterName: shelters.name,
        flatFriendly: pets.flatFriendly,
        goodWithKids: pets.goodWithKids,
        goodWithCats: pets.goodWithCats,
        goodWithDogs: pets.goodWithDogs,
        maxAloneHours: pets.maxAloneHours,
        energy: pets.energy,
        listedAt: pets.listedAt,
        createdAt: pets.createdAt,
        waitingDays: waitingDaysSql,
        distanceKm: distance,
        photoBase: petPhotos.pathBase,
        photoAlt: petPhotos.alt,
      })
      .from(pets)
      .innerJoin(shelters, eq(shelters.id, pets.shelterId))
      .leftJoin(
        petPhotos,
        and(eq(petPhotos.petId, pets.id), eq(petPhotos.position, 0)),
      )
      .where(
        and(
          ...browseConstraints(filters),
          eq(shelters.status, "verified"),
          filters.radiusKm === undefined
            ? undefined
            : sql`${distance} <= ${filters.radiusKm}`,
        ),
      )
      .orderBy(desc(waitingDaysSql), pets.id);

    return rows.map((row) => ({
      pet: {
        id: row.id,
        name: row.name,
        species: row.species,
        breed: row.breed,
        ageMonths: ageInMonths(row.ageEstimateMonths, row.birthDate),
        shelterName: row.shelterName,
        maxAloneHours: row.maxAloneHours,
        photo: row.photoBase
          ? { pathBase: row.photoBase, alt: row.photoAlt ?? row.name }
          : null,
      },
      reserved: row.status === "reserved",
      distanceKm: row.distanceKm,
      waitingDays: row.waitingDays,
      listedAt: (row.listedAt ?? row.createdAt).getTime(),
      traits: {
        flatFriendly: row.flatFriendly,
        goodWithKids: row.goodWithKids,
        goodWithCats: row.goodWithCats,
        goodWithDogs: row.goodWithDogs,
        maxAloneHours: row.maxAloneHours,
        energy: row.energy,
        waitingDays: row.waitingDays,
        distanceKm: row.distanceKm,
      },
    }));
  }
}

function ageInMonths(estimate: number | null, birthDate: string | null) {
  if (estimate !== null) return estimate;
  if (!birthDate) return null;
  const born = new Date(birthDate);
  const now = new Date();
  return (
    (now.getUTCFullYear() - born.getUTCFullYear()) * MONTHS_PER_YEAR +
    now.getUTCMonth() -
    born.getUTCMonth()
  );
}
