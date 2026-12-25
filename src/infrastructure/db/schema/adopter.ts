import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  uuid,
} from "drizzle-orm/pg-core";
import {
  EXPERIENCE_LEVELS,
  HOME_TYPES,
  TENURES,
  type OtherPets,
} from "../../../domain/adopter/AdopterProfile";
import { timestamps, timestamptz } from "./columns";
import { users } from "./users";

export const homeType = pgEnum("home_type", HOME_TYPES);
export const tenure = pgEnum("tenure", TENURES);
export const experienceLevel = pgEnum("experience_level", EXPERIENCE_LEVELS);

// Answers are nullable because the profile is saved one step at a time;
// completed_at marks a profile that has all of them.
export const adopterProfiles = pgTable(
  "adopter_profiles",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    homeType: homeType("home_type"),
    tenure: tenure("tenure"),
    landlordAllowsPets: boolean("landlord_allows_pets"),
    hasGarden: boolean("has_garden"),
    adults: integer("adults"),
    children: integer("children"),
    childrenAges: text("children_ages"),
    otherPets: jsonb("other_pets").$type<OtherPets>(),
    hoursAway: integer("hours_away"),
    carePlan: text("care_plan"),
    experience: experienceLevel("experience"),
    motivation: text("motivation"),
    matchCriteria: jsonb("match_criteria").$type<Record<string, unknown>>(),
    completedAt: timestamptz("completed_at"),
    ...timestamps,
  },
  (t) => [
    check("adopter_profiles_adults_range", sql`${t.adults} between 1 and 10`),
    check(
      "adopter_profiles_children_range",
      sql`${t.children} between 0 and 10`,
    ),
    check(
      "adopter_profiles_hours_away_range",
      sql`${t.hoursAway} between 0 and 16`,
    ),
    check(
      "adopter_profiles_care_plan_length",
      sql`char_length(${t.carePlan}) <= 500`,
    ),
    check(
      "adopter_profiles_motivation_length",
      sql`char_length(${t.motivation}) <= 500`,
    ),
  ],
);
