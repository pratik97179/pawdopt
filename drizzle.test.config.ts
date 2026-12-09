import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/infrastructure/db/schema/testMail.ts",
  out: "./src/infrastructure/db/test-migrations",
});
