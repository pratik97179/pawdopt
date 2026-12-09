import { pgTable, text } from "drizzle-orm/pg-core";
import { id, timestamps } from "./columns";

// Migrated separately so the table exists only on the test database.
export const testMail = pgTable("test_mail", {
  id: id(),
  to: text("to").notNull(),
  subject: text("subject").notNull(),
  html: text("html").notNull(),
  text: text("text").notNull(),
  ...timestamps,
});
