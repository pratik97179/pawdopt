import { sql } from "drizzle-orm";
import {
  check,
  index,
  pgTable,
  primaryKey,
  text,
  uuid,
} from "drizzle-orm/pg-core";
import { applications } from "./applications";
import { id, timestamps, timestamptz } from "./columns";
import { users } from "./users";

export const threads = pgTable("threads", {
  id: id(),
  applicationId: uuid("application_id")
    .notNull()
    .unique()
    .references(() => applications.id, { onDelete: "cascade" }),
  ...timestamps,
});

const threadId = () =>
  uuid("thread_id")
    .notNull()
    .references(() => threads.id, { onDelete: "cascade" });

export const messages = pgTable(
  "messages",
  {
    id: id(),
    threadId: threadId(),
    senderId: uuid("sender_id").references(() => users.id, {
      onDelete: "set null",
    }),
    body: text("body").notNull(),
    ...timestamps,
  },
  (t) => [
    index("messages_thread_created_idx").on(t.threadId, t.createdAt),
    check("messages_body_length", sql`char_length(${t.body}) <= 2000`),
  ],
);

export const threadReads = pgTable(
  "thread_reads",
  {
    threadId: threadId(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lastReadAt: timestamptz("last_read_at").notNull(),
    ...timestamps,
  },
  (t) => [primaryKey({ columns: [t.threadId, t.userId] })],
);
