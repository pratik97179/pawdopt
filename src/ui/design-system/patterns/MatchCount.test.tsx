import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { MatchCount } from "./MatchCount";

it("shows the count with the area and radius", () => {
  render(<MatchCount count={9} locality="Indiranagar" radiusKm={10} />);
  const status = screen.getByRole("status");
  expect(status).toHaveTextContent("9");
  expect(status).toHaveTextContent("pets fit your home");
  expect(status).toHaveTextContent("within 10 km of Indiranagar");
});

it("uses the singular for one pet", () => {
  render(<MatchCount count={1} locality="Indiranagar" radiusKm={10} />);
  expect(screen.getByRole("status")).toHaveTextContent("pet fits your home");
});

it("shows zero", () => {
  render(<MatchCount count={0} locality="Indiranagar" radiusKm={10} />);
  expect(screen.getByRole("status")).toHaveTextContent("0");
});
