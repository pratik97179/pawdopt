import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const eslint = new ESLint();

/**
 * Lints a one-line import as if it lived at the given path.
 * @param filePath pretend location of the file
 * @param specifier module being imported
 * @returns whether the boundary rule rejected it
 */
async function isRejected(filePath: string, specifier: string) {
  const [result] = await eslint.lintText(`import "${specifier}";\n`, {
    filePath,
  });
  return result.messages.some((m) => m.ruleId === "no-restricted-imports");
}

describe("layer boundaries", () => {
  it.each([
    ["src/domain/pet/Pet.ts", "@/application/ports/PetRepository"],
    ["src/domain/pet/Pet.ts", "react"],
    ["src/domain/pet/Pet.ts", "../../infrastructure/db/client"],
    ["src/application/use-cases/pet/ListPets.ts", "@/infrastructure/db/client"],
    ["src/application/use-cases/pet/ListPets.ts", "next/headers"],
    ["src/infrastructure/mail/Mailer.ts", "@/ui/features/Pet"],
    ["src/ui/features/Pet.tsx", "@/infrastructure/db/client"],
    ["src/app/page.tsx", "@/infrastructure/db/client"],
  ])("rejects %s importing %s", async (filePath, specifier) => {
    expect(await isRejected(filePath, specifier)).toBe(true);
  });

  it.each([
    ["src/domain/pet/Pet.ts", "../application/ApplicationStatus"],
    ["src/application/use-cases/pet/ListPets.ts", "@/domain/shared/Result"],
    ["src/infrastructure/mail/Mailer.ts", "@/application/ports/Mailer"],
    ["src/ui/features/Pet.tsx", "@/composition/container"],
    ["src/app/page.tsx", "next/link"],
  ])("allows %s importing %s", async (filePath, specifier) => {
    expect(await isRejected(filePath, specifier)).toBe(false);
  });
});
