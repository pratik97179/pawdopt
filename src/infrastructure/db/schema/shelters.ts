import { sql } from "drizzle-orm";
import {
  check,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import {
  SHELTER_MEMBER_ROLES,
  SHELTER_STATUSES,
} from "../../../domain/shelter/Shelter";
import { id, timestamps, timestamptz } from "./columns";
import { localities } from "./localities";
import { users } from "./users";

export const shelterStatus = pgEnum("shelter_status", SHELTER_STATUSES);
export const shelterMemberRole = pgEnum(
  "shelter_member_role",
  SHELTER_MEMBER_ROLES,
);

export const shelters = pgTable(
  "shelters",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    registrationNo: text("registration_no").notNull(),
    status: shelterStatus("status").notNull().default("pending"),
    localityId: uuid("locality_id")
      .notNull()
      .references(() => localities.id),
    address: text("address").notNull(),
    lat: numeric("lat", { precision: 9, scale: 6, mode: "number" }).notNull(),
    lng: numeric("lng", { precision: 9, scale: 6, mode: "number" }).notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    about: text("about").notNull().default(""),
    logoPath: text("logo_path"),
    hours: text("hours").notNull().default(""),
    typicalReplyHours: integer("typical_reply_hours").notNull().default(48),
    verifiedAt: timestamptz("verified_at"),
    ...timestamps,
  },
  (t) => [check("shelters_about_length", sql`char_length(${t.about}) <= 1200`)],
);

export const shelterMembers = pgTable(
  "shelter_members",
  {
    shelterId: uuid("shelter_id")
      .notNull()
      .references(() => shelters.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    memberRole: shelterMemberRole("member_role").notNull(),
    ...timestamps,
  },
  (t) => [
    primaryKey({ columns: [t.shelterId, t.userId] }),
    unique("shelter_members_user_unique").on(t.userId),
  ],
);
