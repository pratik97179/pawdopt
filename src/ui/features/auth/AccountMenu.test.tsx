import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { NavAccount } from "@/ui/features/layout/navAccount";
import { AccountMenu } from "./AccountMenu";

const account = (): NavAccount => ({
  name: "Asha Rao",
  signOutAction: vi.fn(async () => {}),
});

describe("AccountMenu", () => {
  it("opens a menu with the name, the user's pages and Sign out", () => {
    render(<AccountMenu account={account()} />);
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    expect(screen.getByRole("menu")).toBeVisible();
    expect(screen.getByText("Asha Rao")).toBeVisible();
    expect(
      screen.getAllByRole("menuitem").map((item) => item.textContent),
    ).toEqual(["List a pet", "My pets", "Settings", "Sign out"]);
  });

  it("moves with arrow keys and wraps", () => {
    render(<AccountMenu account={account()} />);
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    expect(screen.getByRole("menuitem", { name: "List a pet" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });
    expect(screen.getByRole("menuitem", { name: "Sign out" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "List a pet" })).toHaveFocus();
  });

  it("closes on Esc and returns focus to the avatar", async () => {
    render(<AccountMenu account={account()} />);
    const trigger = screen.getByRole("button", { name: "Account menu" });
    fireEvent.click(trigger);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(trigger).toHaveFocus();
  });

  it("closes on click outside", async () => {
    render(
      <>
        <AccountMenu account={account()} />
        <p>elsewhere</p>
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    fireEvent.pointerDown(screen.getByText("elsewhere"));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });
});
