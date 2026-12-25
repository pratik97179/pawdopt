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
import { localities, petPhotos, pets, users } from "../schema";
import { ageInMonths, waitingDaysSql } from "./petColumns";
import { findPetProfile } from "./petProfileQuery";

/** Great-circle distance in km between the owner's neighbourhood and a point, as SQL. */
function distanceKmSql(lat: number, lng: number): SQL<number> {
  return sql<number>`(2 * 6371 * asin(least(1, sqrt(
    power(sin(radians(${localities.lat} - ${lat}::float8) / 2), 2) +
    cos(radians(${lat}::float8)) * cos(radians(${localities.lat})) *
    power(sin(radians(${localities.lng} - ${lng}::float8) / 2), 2)
  ))))::float8`;
}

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
  // A mixed litter has both sexes, so it answers either choice.
  if (filters.sex) list.push(inArray(pets.sex, [filters.sex, "mixed"]));
  if (filters.goodWithKids) list.push(eq(pets.goodWithKids, "yes"));
  if (filters.goodWithCats) list.push(eq(pets.goodWithCats, "yes"));
  if (filters.goodWithDogs) list.push(eq(pets.goodWithDogs, "yes"));
  if (filters.flatFriendly) list.push(eq(pets.flatFriendly, true));
  return list;
}

export class DrizzlePetRepository implements PetRepository {
  constructor(private readonly db: Database) {}

  findProfile(id: string) {
    return findPetProfile(this.db, id);
  }

  findMatches(criteria: MatchCriteria) {
    const distance = distanceKmSql(criteria.origin.lat, criteria.origin.lng);
    return this.candidates(distance, [
      ...constraints(criteria),
      sql`${distance} <= ${criteria.radiusKm}`,
    ]);
  }

  findListed(ids: readonly string[], origin: GeoPoint) {
    return this.candidates(distanceKmSql(origin.lat, origin.lng), [
      inArray(pets.id, [...ids]),
      inArray(pets.status, ["available", "reserved"]),
    ]);
  }

  /** Pets that meet every condition, longest waiting first. */
  private async candidates(
    distance: SQL<number>,
    where: readonly SQL[],
  ): Promise<readonly MatchCandidate[]> {
    const rows = await this.db
      .select({
        id: pets.id,
        name: pets.name,
        species: pets.species,
        breed: pets.breed,
        sex: pets.sex,
        ageEstimateMonths: pets.ageEstimateMonths,
        birthDate: pets.birthDate,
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
        photoWidth: petPhotos.width,
        photoHeight: petPhotos.height,
      })
      .from(pets)
      .innerJoin(users, eq(users.id, pets.ownerId))
      .innerJoin(localities, eq(localities.id, users.localityId))
      .leftJoin(
        petPhotos,
        and(eq(petPhotos.petId, pets.id), eq(petPhotos.position, 0)),
      )
      .where(and(...where))
      .orderBy(desc(waitingDaysSql), pets.id);

    return rows.map((row) => ({
      pet: {
        id: row.id,
        name: row.name,
        species: row.species,
        breed: row.breed,
        sex: row.sex,
        ageMonths: ageInMonths(row.ageEstimateMonths, row.birthDate),
        maxAloneHours: row.maxAloneHours,
        photo: row.photoBase
          ? {
              pathBase: row.photoBase,
              alt: row.photoAlt ?? row.name,
              ...(row.photoWidth && row.photoHeight
                ? { ratio: row.photoWidth / row.photoHeight }
                : null),
            }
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
        sex: pets.sex,
        ageEstimateMonths: pets.ageEstimateMonths,
        birthDate: pets.birthDate,
        status: pets.status,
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
      .innerJoin(users, eq(users.id, pets.ownerId))
      .innerJoin(localities, eq(localities.id, users.localityId))
      .leftJoin(
        petPhotos,
        and(eq(petPhotos.petId, pets.id), eq(petPhotos.position, 0)),
      )
      .where(
        and(
          ...browseConstraints(filters),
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
        sex: row.sex,
        ageMonths: ageInMonths(row.ageEstimateMonths, row.birthDate),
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
