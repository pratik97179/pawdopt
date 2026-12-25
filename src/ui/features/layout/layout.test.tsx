import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Breadcrumbs } from "./Breadcrumbs";
import { AppShell } from "./AppShell";
import { MobileActionBar } from "./MobileActionBar";
import { PageGrid } from "./PageGrid";
import { StatusPage } from "@/ui/features/status/StatusPage";
import { Action } from "@/ui/system/primitives/Action/Action";
import { StickyPanel } from "./StickyPanel";
import { TabBar } from "./TabBar";
import { TopNav } from "./TopNav";
import { isActivePath } from "./navItems";

const pathname = vi.hoisted(() => ({ current: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

beforeEach(() => {
  pathname.current = "/";
});

describe("isActivePath", () => {
  it.each([
    ["/", "/", true],
    ["/pets", "/", false],
    ["/pets", "/pets", true],
    ["/pets/juniper", "/pets", true],
    ["/petshop", "/pets", false],
  ])("%s against %s is %s", (path, href, expected) => {
    expect(isActivePath(path, href)).toBe(expected);
  });
});

describe("TopNav", () => {
  it("lists Discover, Pets and Map and a Sign in button", () => {
    render(<TopNav />);
    const main = screen.getByRole("navigation", { name: "Main" });
    expect(
      within(main)
        .getAllByRole("link")
        .map((l) => l.textContent),
    ).toEqual(["Discover", "Pets", "Map"]);
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/sign-in",
    );
  });

  it("shows the account menu instead of Sign in when signed in", () => {
    render(
      <TopNav
        account={{
          name: "Asha Rao",
          signOutAction: async () => {},
        }}
      />,
    );
    expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull();
    expect(screen.getByRole("button", { name: "Account menu" })).toBeVisible();
  });

  it("marks the current section", () => {
    pathname.current = "/pets/juniper";
    render(<TopNav />);
    expect(screen.getByRole("link", { name: "Pets" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Discover" })).not.toHaveAttribute(
      "aria-current",
    );
  });
});

describe("TabBar", () => {
  it("reaches every place, the viewer's own behind You", () => {
    render(<TabBar />);
    const you = screen.getByRole("button", { name: "You" });
    expect(you).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(you);
    expect(you).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("link").map((l) => l.textContent)).toEqual([
      "Discover",
      "Pets",
      "Map",
      "Shortlist",
      "Messages",
      "Applications",
      "List a pet",
      "My pets",
      "Settings",
      "Sign in",
    ]);
  });

  it("offers to sign out instead of in when signed in", () => {
    render(
      <TabBar account={{ name: "Asha Rao", signOutAction: async () => {} }} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "You" }));
    expect(screen.getByText("Asha Rao")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull();
  });

  it("marks the active tab", () => {
    pathname.current = "/messages";
    render(<TabBar />);
    expect(screen.getByRole("link", { name: "Messages" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});

describe("AppShell", () => {
  it("puts the skip link before the nav and targets main", () => {
    const { container } = render(<AppShell>content</AppShell>);
    const first = container.querySelector("a");
    expect(first).toHaveTextContent("Skip to content");
    expect(first).toHaveAttribute("href", "#content");
    expect(screen.getByRole("main")).toHaveAttribute("id", "content");
  });
});

describe("Breadcrumbs", () => {
  it("renders a labelled nav and marks the last item as current", () => {
    render(
      <Breadcrumbs
        items={[{ label: "Discover", href: "/" }, { label: "Juniper" }]}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getByRole("link", { name: "Discover" })).toBeVisible();
    const current = within(nav).getByText("Juniper");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(within(nav).queryByRole("link", { name: "Juniper" })).toBeNull();
  });
});

describe("PageGrid", () => {
  it.each(["5/7", "7/5", "4/8"] as const)("records the %s layout", (layout) => {
    const { container } = render(
      <PageGrid layout={layout}>
        <div />
        <div />
      </PageGrid>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-layout", layout);
  });
});

describe("panels", () => {
  it("StickyPanel is a labelled complementary region", () => {
    render(<StickyPanel label="Apply">x</StickyPanel>);
    expect(screen.getByRole("complementary", { name: "Apply" })).toBeVisible();
  });

  it("MobileActionBar is a labelled region", () => {
    render(<MobileActionBar label="Apply">x</MobileActionBar>);
    expect(screen.getByRole("region", { name: "Apply" })).toBeInTheDocument();
  });
});

describe("StatusPage", () => {
  it("shows one sentence, one photo and one action", () => {
    render(
      <StatusPage message="Gone.">
        <Action href="/">Home</Action>
      </StatusPage>,
    );
    expect(screen.getByText("Gone.")).toBeVisible();
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});
