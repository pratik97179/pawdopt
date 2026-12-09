import {
  boolean,
  index,
  jsonb,
  pgEnum,
  pgTable,
  uuid,
} from "drizzle-orm/pg-core";
import { NOTIFICATION_TYPES } from "../../../domain/notification/Notification";
import { id, timestamps, timestamptz } from "./columns";
import { users } from "./users";

export const notificationType = pgEnum("notification_type", NOTIFICATION_TYPES);

const userId = () =>
  uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" });

export const notifications = pgTable(
  "notifications",
  {
    id: id(),
    userId: userId(),
    type: notificationType("type").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
    readAt: timestamptz("read_at"),
    ...timestamps,
  },
  (t) => [index("notifications_user_read_idx").on(t.userId, t.readAt)],
);

const emailPref = (name: string) => boolean(name).notNull().default(true);

export const notificationPrefs = pgTable("notification_prefs", {
  userId: userId().primaryKey(),
  emailApplications: emailPref("email_applications"),
  emailVisits: emailPref("email_visits"),
  emailMessages: emailPref("email_messages"),
  emailShortlist: emailPref("email_shortlist"),
  emailMatches: emailPref("email_matches"),
  ...timestamps,
});
