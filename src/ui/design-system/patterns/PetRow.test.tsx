import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { PetRow } from "./PetRow";

const pet = {
  id: "p1",
  name: "Biscuit",
  announce: "",
  detail: "",
  distance: "3 km away",
  reasons: ["Fine in a flat", "Good with kids"],
  waitingDays: 0,
  photo: { pathBase: "/seed/biscuit", alt: "Biscuit the beagle" },
};

it("is one link to the pet with name, first reason and distance", () => {
  render(<PetRow pet={pet} />);
  const link = screen.getByRole("link");
  expect(link).toHaveAttribute("href", "/pets/p1");
  expect(link).toHaveTextContent("Biscuit");
  expect(link).toHaveTextContent("Fine in a flat");
  expect(link).not.toHaveTextContent("Good with kids");
  expect(link).toHaveTextContent("3 km away");
});
