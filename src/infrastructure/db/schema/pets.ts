import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import {
  COMPATIBILITIES,
  GROOMING_LEVELS,
  PET_SEXES,
  PET_SIZES,
  PET_STATUSES,
  SPECIES,
} from "../../../domain/pet/Pet";
import { id, timestamps, timestamptz } from "./columns";
import { shelters } from "./shelters";

export const species = pgEnum("species", SPECIES);
export const petSex = pgEnum("pet_sex", PET_SEXES);
export const petSize = pgEnum("pet_size", PET_SIZES);
export const compatibility = pgEnum("compatibility", COMPATIBILITIES);
export const groomingLevel = pgEnum("grooming_level", GROOMING_LEVELS);
export const petStatus = pgEnum("pet_status", PET_STATUSES);

export const pets = pgTable(
  "pets",
  {
    id: id(),
    shelterId: uuid("shelter_id")
      .notNull()
      .references(() => shelters.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    species: species("species").notNull(),
    breed: text("breed").notNull(),
    sex: petSex("sex").notNull(),
    neutered: boolean("neutered").notNull(),
    birthDate: date("birth_date"),
    ageEstimateMonths: integer("age_estimate_months"),
    size: petSize("size").notNull(),
    weightKg: numeric("weight_kg", {
      precision: 4,
      scale: 1,
      mode: "number",
    }).notNull(),
    goodWithKids: compatibility("good_with_kids").notNull(),
    goodWithCats: compatibility("good_with_cats").notNull(),
    goodWithDogs: compatibility("good_with_dogs").notNull(),
    flatFriendly: boolean("flat_friendly").notNull(),
    maxAloneHours: integer("max_alone_hours").notNull(),
    energy: integer("energy").notNull(),
    exerciseHours: numeric("exercise_hours", {
      precision: 3,
      scale: 1,
      mode: "number",
    }).notNull(),
    grooming: groomingLevel("grooming").notNull(),
    houseTrained: boolean("house_trained").notNull(),
    vaccinated: boolean("vaccinated").notNull(),
    microchipped: boolean("microchipped").notNull(),
    healthNotes: text("health_notes").notNull().default(""),
    story: text("story").notNull().default(""),
    feeInr: integer("fee_inr").notNull(),
    feeIncludes: text("fee_includes").notNull().default(""),
    status: petStatus("status").notNull().default("draft"),
    listedAt: timestamptz("listed_at"),
    adoptedAt: timestamptz("adopted_at"),
    ...timestamps,
  },
  (t) => [
    index("pets_status_shelter_idx").on(t.status, t.shelterId),
    index("pets_species_status_idx").on(t.species, t.status),
    check("pets_max_alone_range", sql`${t.maxAloneHours} between 0 and 12`),
    check("pets_energy_range", sql`${t.energy} between 1 and 5`),
    check("pets_fee_non_negative", sql`${t.feeInr} >= 0`),
    check("pets_story_length", sql`char_length(${t.story}) <= 1200`),
  ],
);

export const petPhotos = pgTable(
  "pet_photos",
  {
    id: id(),
    petId: uuid("pet_id")
      .notNull()
      .references(() => pets.id, { onDelete: "cascade" }),
    pathBase: text("path_base").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    position: integer("position").notNull(),
    alt: text("alt").notNull(),
    ...timestamps,
  },
  (t) => [unique("pet_photos_pet_position_unique").on(t.petId, t.position)],
);
