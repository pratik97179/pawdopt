import { describe, expect, it } from "vitest";
import { InMemoryPets } from "../../../../tests/support/InMemoryDiscovery";
import { pet as traits } from "@/domain/matching/fixtures";
import type { MatchablePet } from "@/domain/matching/MatchablePet";
import type { Species } from "@/domain/pet/Pet";
import type { MatchCandidate } from "../../ports/PetRepository";
import { parseBrowseQuery } from "../../dto/browsePets";
import { browsePets, toBrowseFilters } from "./BrowsePets";

const candidate = (
  id: string,
  ageMonths: number | null,
  species: Species = "dog",
  over: Partial<MatchablePet> = {},
): MatchCandidate => ({
  pet: {
    id,
    name: id,
    species,
    breed: "Indie",
    ageMonths,
    shelterName: "Riverside",
    maxAloneHours: 8,
    photo: null,
  },
  traits: traits(over),
});

const deps = (rows: readonly MatchCandidate[]) => ({
  pets: new InMemoryPets(rows),
});

const rows = [
  candidate("pup", 6, "dog", { waitingDays: 1 }),
  candidate("young", 20, "dog", { waitingDays: 5 }),
  candidate("adult", 60, "cat", { waitingDays: 9, distanceKm: 12 }),
  candidate("senior", 120, "cat", { waitingDays: 3, goodWithKids: "no" }),
  candidate("unknown", null, "dog", { waitingDays: 2 }),
];

const ids = async (params: Record<string, string>) => {
  const result = await browsePets(deps(rows), params);
  if (!result.ok) throw new Error(result.error.message);
  return result.value.items.map((item) => item.pet.id);
};

describe("toBrowseFilters", () => {
  it("maps query keys to repository filters", () => {
    expect(
      toBrowseFilters({
        species: "cat",
        kids: true,
        radius: 5,
        reserved: true,
      }),
    ).toMatchObject({
      species: "cat",
      goodWithKids: true,
      radiusKm: 5,
      includeReserved: true,
    });
  });

  it("leaves reserved pets out by default", () => {
    expect(toBrowseFilters({}).includeReserved).toBe(false);
  });
});

describe("browsePets", () => {
  it("lists everything, newest first, with no filters", async () => {
    expect(await ids({})).toEqual([
      "pup",
      "unknown",
      "senior",
      "young",
      "adult",
    ]);
  });

  it("lists longest waiting first when asked", async () => {
    expect(await ids({ sort: "waiting" })).toEqual([
      "adult",
      "young",
      "senior",
      "unknown",
      "pup",
    ]);
  });

  it.each([
    ["baby", ["pup"]],
    ["young", ["young"]],
    ["adult", ["adult"]],
    ["senior", ["senior"]],
  ])("filters the %s age band", async (age, expected) => {
    expect(await ids({ age })).toEqual(expected);
  });

  it("combines species and trait filters", async () => {
    expect(await ids({ species: "cat", kids: "1" })).toEqual(["adult"]);
  });

  it("limits by radius", async () => {
    expect(await ids({ radius: "10" })).not.toContain("adult");
  });

  it("ignores unknown and invalid values", async () => {
    expect(
      await ids({ species: "ferret", age: "x", radius: "31", kids: "yes" }),
    ).toHaveLength(5);
  });

  it("reports the total and no cursor when everything fits", async () => {
    const result = await browsePets(deps(rows), {});
    expect(result).toMatchObject({
      ok: true,
      value: { total: 5, nextCursor: null },
    });
  });

  it("reads a place and any whole radius up to 30 km from the URL", () => {
    const query = parseBrowseQuery({
      near: "Indiranagar",
      lat: "12.97",
      lng: "77.64",
      radius: "13",
    });
    expect(query).toMatchObject({ near: "Indiranagar", lat: 12.97, lng: 77.64 });
    expect(toBrowseFilters(query).radiusKm).toBe(13);
  });

  it("filters radius 0 to the area's own streets and ignores bad radii", () => {
    expect(toBrowseFilters(parseBrowseQuery({ radius: "0" })).radiusKm).toBe(1);
    expect(parseBrowseQuery({ radius: "31" }).radius).toBeUndefined();
    expect(parseBrowseQuery({ radius: "abc" }).radius).toBeUndefined();
    expect(parseBrowseQuery({ lat: "95" }).lat).toBeUndefined();
  });
});

const many = (n: number, over: (i: number) => Partial<MatchablePet>) =>
  Array.from({ length: n }, (_, i) =>
    candidate(`p${String(i).padStart(2, "0")}`, 24, "dog", over(i)),
  );

const pageThrough = async (
  rowset: readonly MatchCandidate[],
  params: Record<string, string> = {},
) => {
  const seen: string[] = [];
  let cursor: string | undefined;
  let pages = 0;
  do {
    const result = await browsePets(deps(rowset), { ...params, cursor });
    if (!result.ok) throw new Error(result.error.message);
    seen.push(...result.value.items.map((item) => item.pet.id));
    cursor = result.value.nextCursor ?? undefined;
    pages += 1;
  } while (cursor);
  return { seen, pages };
};

describe("browsePets sorting and paging", () => {
  it("returns 24 per page and a cursor while more remain", async () => {
    const result = await browsePets(
      deps(many(30, (i) => ({ waitingDays: i }))),
      {},
    );
    expect(result).toMatchObject({ ok: true, value: { total: 30 } });
    if (!result.ok) return;
    expect(result.value.items).toHaveLength(24);
    expect(result.value.nextCursor).toEqual(expect.any(String));
  });

  it("has no duplicates or gaps when every pet shares a sort key", async () => {
    const rowset = many(60, () => ({ waitingDays: 4, distanceKm: 2 }));
    for (const sort of ["nearest", "waiting", "newest", "best"]) {
      const { seen, pages } = await pageThrough(rowset, {
        sort,
        home: "flat",
        household: "adults",
        away: "few_hours",
      });
      expect(pages).toBe(3);
      expect(new Set(seen).size).toBe(60);
      expect(seen).toEqual(rowset.map(({ pet }) => pet.id));
    }
  });

  it("keeps ties stable across a page boundary", async () => {
    const rowset = many(50, (i) => ({ waitingDays: i < 30 ? 9 : 1 }));
    const { seen } = await pageThrough(rowset, { sort: "waiting" });
    expect(new Set(seen).size).toBe(50);
    expect(seen.slice(0, 30)).toEqual(rowset.slice(0, 30).map((r) => r.pet.id));
  });

  it("sorts nearest first", async () => {
    const rowset = [
      candidate("far", 24, "dog", { distanceKm: 8 }),
      candidate("near", 24, "dog", { distanceKm: 1 }),
    ];
    const result = await browsePets(deps(rowset), { sort: "nearest" });
    expect(result.ok && result.value.items.map((i) => i.pet.id)).toEqual([
      "near",
      "far",
    ]);
  });

  it("sorts newest and longest waiting in opposite orders", async () => {
    const newest = await pageThrough(rows, { sort: "newest" });
    const waiting = await pageThrough(rows, { sort: "waiting" });
    expect(newest.seen).toEqual([...waiting.seen].reverse());
    expect(waiting.seen[0]).toBe("adult");
  });

  it("sorts best fit by score", async () => {
    const rowset = [
      candidate("plain", 24, "dog", { goodWithCats: "no", goodWithDogs: "no" }),
      candidate("friendly", 24, "dog", { goodWithKids: "yes" }),
    ];
    const result = await browsePets(deps(rowset), {
      sort: "best",
      home: "house",
      household: "adults",
      away: "few_hours",
    });
    expect(result.ok && result.value.items[0].pet.id).toBe("friendly");
  });

  it("defaults to best fit when answers are in the URL or saved", async () => {
    const answers = { home: "flat", household: "adults", away: "few_hours" };
    const fromUrl = await browsePets(deps(rows), answers);
    const saved = await browsePets(deps(rows), {}, { answers } as never);
    expect(fromUrl).toMatchObject({
      value: { sort: "best", fitAvailable: true },
    });
    expect(saved).toMatchObject({
      value: { sort: "best", fitAvailable: true },
    });
  });

  it("defaults to newest and refuses best fit without answers", async () => {
    expect(await browsePets(deps(rows), {})).toMatchObject({
      value: { sort: "newest", fitAvailable: false },
    });
    expect(await browsePets(deps(rows), { sort: "best" })).toMatchObject({
      value: { sort: "newest", fitAvailable: false },
    });
  });

  it("rejects a cursor it cannot read", async () => {
    const result = await browsePets(deps(rows), { cursor: "garbage" });
    expect(result).toMatchObject({ ok: false, error: { code: "VALIDATION" } });
  });
});
