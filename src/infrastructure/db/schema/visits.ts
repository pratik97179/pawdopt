import { sql } from "drizzle-orm";
import {
  check,
  integer,
  pgEnum,
  pgTable,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import {
  VISIT_DURATIONS_MIN,
  VISIT_STATUSES,
} from "../../../domain/visit/Visit";
import { applications } from "./applications";
import { id, isOneOf, timestamps, timestamptz } from "./columns";
import { shelters } from "./shelters";

export const visitStatus = pgEnum("visit_status", VISIT_STATUSES);

export const visitSlots = pgTable(
  "visit_slots",
  {
    id: id(),
    shelterId: uuid("shelter_id")
      .notNull()
      .references(() => shelters.id, { onDelete: "cascade" }),
    startsAt: timestamptz("starts_at").notNull(),
    durationMin: integer("duration_min").notNull(),
    capacity: integer("capacity").notNull(),
    bookedCount: integer("booked_count").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    check("visit_slots_duration", isOneOf(t.durationMin, VISIT_DURATIONS_MIN)),
    check("visit_slots_capacity_range", sql`${t.capacity} between 1 and 3`),
    check(
      "visit_slots_booked_within_capacity",
      sql`${t.bookedCount} <= ${t.capacity}`,
    ),
  ],
);

export const visits = pgTable(
  "visits",
  {
    id: id(),
    slotId: uuid("slot_id")
      .notNull()
      .references(() => visitSlots.id),
    applicationId: uuid("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    status: visitStatus("status").notNull().default("scheduled"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("visits_one_scheduled_per_application_idx")
      .on(t.applicationId)
      .where(sql`${t.status} = 'scheduled'`),
  ],
);
