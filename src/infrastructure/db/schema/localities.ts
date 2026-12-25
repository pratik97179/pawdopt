import { numeric, pgTable, text, unique } from "drizzle-orm/pg-core";
import { id, timestamps } from "./columns";

export const localities = pgTable(
  "localities",
  {
    id: id(),
    name: text("name").notNull(),
    city: text("city").notNull(),
    lat: numeric("lat", { precision: 9, scale: 6, mode: "number" }).notNull(),
    lng: numeric("lng", { precision: 9, scale: 6, mode: "number" }).notNull(),
    ...timestamps,
  },
  (t) => [unique("localities_city_name_unique").on(t.city, t.name)],
);
