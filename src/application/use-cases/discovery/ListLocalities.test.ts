import { expect, it } from "vitest";
import { InMemoryLocalities } from "../../../../tests/support/InMemoryDiscovery";
import { listLocalities } from "./ListLocalities";

const at = (id: string, name: string) => ({ id, name, lat: 12.9, lng: 77.6 });

it("returns localities sorted by name", async () => {
  const repo = new InMemoryLocalities([
    at("3", "Whitefield"),
    at("1", "Koramangala"),
    at("2", "Indiranagar"),
  ]);

  const result = await listLocalities(repo);

  expect(result.map((l) => l.name)).toEqual([
    "Indiranagar",
    "Koramangala",
    "Whitefield",
  ]);
});

it("returns an empty list when none are seeded", async () => {
  expect(await listLocalities(new InMemoryLocalities([]))).toEqual([]);
});
