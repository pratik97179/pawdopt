import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { NavAccount } from "@/ui/design-system/layout/navAccount";
import { AccountMenu } from "./AccountMenu";

const account = (role: NavAccount["role"] = "adopter"): NavAccount => ({
  name: "Asha Rao",
  role,
  signOutAction: vi.fn(async () => {}),
});

describe("AccountMenu", () => {
  it("opens a menu with the name, Settings and Sign out", () => {
    render(<AccountMenu account={account()} />);
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    const menu = screen.getByRole("menu");
    expect(menu).toHaveTextContent("Asha Rao");
    expect(
      screen.getAllByRole("menuitem").map((item) => item.textContent),
    ).toEqual(["Settings", "Sign out"]);
  });

  it("shows Shelter dashboard for shelter staff only", () => {
    render(<AccountMenu account={account("shelter_staff")} />);
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    expect(
      screen.getByRole("menuitem", { name: "Shelter dashboard" }),
    ).toHaveAttribute("href", "/shelter");
  });

  it("moves with arrow keys and wraps", () => {
    render(<AccountMenu account={account()} />);
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    expect(screen.getByRole("menuitem", { name: "Settings" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Sign out" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Settings" })).toHaveFocus();
  });

  it("closes on Esc and returns focus to the avatar", () => {
    render(<AccountMenu account={account()} />);
    const trigger = screen.getByRole("button", { name: "Account menu" });
    fireEvent.click(trigger);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("closes on click outside", () => {
    render(
      <>
        <AccountMenu account={account()} />
        <p>elsewhere</p>
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    fireEvent.pointerDown(screen.getByText("elsewhere"));
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
