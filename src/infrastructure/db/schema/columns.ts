import { sql, type SQL } from "drizzle-orm";
import { timestamp, uuid, type AnyPgColumn } from "drizzle-orm/pg-core";

export const id = () => uuid("id").primaryKey().defaultRandom();

export const timestamptz = (name: string) =>
  timestamp(name, { withTimezone: true, mode: "date" });

export const timestamps = {
  createdAt: timestamptz("created_at").notNull().defaultNow(),
  updatedAt: timestamptz("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

/**
 * Condition limiting a column to a fixed list of literals, usable in DDL.
 * @param column column being restricted
 * @param values literals from code, never user input
 * @returns an `IN (...)` expression with inlined values
 */
export function isOneOf(
  column: AnyPgColumn,
  values: readonly (string | number)[],
): SQL {
  const list = values.map((v) => (typeof v === "string" ? `'${v}'` : v));
  return sql`${column} in (${sql.raw(list.join(", "))})`;
}
