import { pgTable, primaryKey, uuid } from "drizzle-orm/pg-core";
import { timestamps, timestamptz } from "./columns";
import { pets } from "./pets";
import { users } from "./users";

const userAndPet = () => ({
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  petId: uuid("pet_id")
    .notNull()
    .references(() => pets.id, { onDelete: "cascade" }),
});

export const shortlistItems = pgTable(
  "shortlist_items",
  { ...userAndPet(), ...timestamps },
  (t) => [primaryKey({ columns: [t.userId, t.petId] })],
);

export const dismissals = pgTable(
  "dismissals",
  { ...userAndPet(), until: timestamptz("until").notNull(), ...timestamps },
  (t) => [primaryKey({ columns: [t.userId, t.petId] })],
);
