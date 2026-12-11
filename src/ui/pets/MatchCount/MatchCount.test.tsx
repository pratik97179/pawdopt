import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { MatchCount } from "./MatchCount";

it("shows the count with its scope", () => {
  render(<MatchCount count={9} scope="within 10 km" />);
  expect(screen.getByRole("status")).toHaveTextContent(
    "9 pets fit your home within 10 km",
  );
});

it("uses the singular for one pet", () => {
  render(<MatchCount count={1} scope="within 10 km" />);
  expect(screen.getByRole("status")).toHaveTextContent("1 pet fits your home");
});

it("shows zero", () => {
  render(<MatchCount count={0} scope="within 10 km" />);
  expect(screen.getByRole("status")).toHaveTextContent("0 pets fit your home");
});
