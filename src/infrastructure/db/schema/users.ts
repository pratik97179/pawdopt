import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  uuid,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";
import { BIO_MAX_LENGTH } from "../../../domain/user/Bio";
import { USER_ROLES } from "../../../domain/user/Role";
import { id, timestamps, timestamptz } from "./columns";
import { localities } from "./localities";

export const userRole = pgEnum("user_role", USER_ROLES);

export const users = pgTable(
  "users",
  {
    id: id(),
    name: text("name"),
    email: text("email").unique(),
    emailVerified: timestamptz("email_verified"),
    image: text("image"),
    role: userRole("role"),
    isFoster: boolean("is_foster").notNull().default(false),
    bio: text("bio").notNull().default(""),
    // An uploaded photo's key; `image` holds whatever the sign-in provider sent.
    photoKey: text("photo_key"),
    localityId: uuid("locality_id").references(() => localities.id, {
      onDelete: "set null",
    }),
    ...timestamps,
  },
  (t) => [
    check(
      "users_bio_length",
      sql`char_length(${t.bio}) <= ${sql.raw(String(BIO_MAX_LENGTH))}`,
    ),
  ],
);

const userId = () =>
  uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" });

// Property names below are the ones the Auth.js Drizzle adapter reads.
export const accounts = pgTable(
  "accounts",
  {
    userId: userId(),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
    ...timestamps,
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] })],
);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: userId(),
  expires: timestamptz("expires").notNull(),
  ...timestamps,
});

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamptz("expires").notNull(),
    ...timestamps,
  },
  (t) => [primaryKey({ columns: [t.identifier, t.token] })],
);
