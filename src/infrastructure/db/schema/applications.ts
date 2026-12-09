import {
  jsonb,
  pgEnum,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import {
  APPLICATION_STATUSES,
  OPEN_APPLICATION_STATUSES,
} from "../../../domain/application/ApplicationStatus";
import { id, isOneOf, timestamps } from "./columns";
import { pets } from "./pets";
import { shelters } from "./shelters";
import { users } from "./users";

export const applicationStatus = pgEnum(
  "application_status",
  APPLICATION_STATUSES,
);

export const applications = pgTable(
  "applications",
  {
    id: id(),
    petId: uuid("pet_id")
      .notNull()
      .references(() => pets.id),
    adopterId: uuid("adopter_id").references(() => users.id, {
      onDelete: "set null",
    }),
    shelterId: uuid("shelter_id")
      .notNull()
      .references(() => shelters.id),
    status: applicationStatus("status").notNull().default("submitted"),
    answers: jsonb("answers")
      .$type<{ sleepingPlace: string; firstWeeksPlan: string }>()
      .notNull(),
    profileSnapshot: jsonb("profile_snapshot")
      .$type<Record<string, unknown>>()
      .notNull(),
    declineReason: text("decline_reason"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("applications_open_per_adopter_pet_idx")
      .on(t.adopterId, t.petId)
      .where(isOneOf(t.status, OPEN_APPLICATION_STATUSES)),
  ],
);

export const applicationEvents = pgTable("application_events", {
  id: id(),
  applicationId: uuid("application_id")
    .notNull()
    .references(() => applications.id, { onDelete: "cascade" }),
  fromStatus: applicationStatus("from_status"),
  toStatus: applicationStatus("to_status").notNull(),
  actorId: uuid("actor_id").references(() => users.id, {
    onDelete: "set null",
  }),
  reason: text("reason"),
  ...timestamps,
});
