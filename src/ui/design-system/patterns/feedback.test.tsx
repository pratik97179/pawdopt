import { act, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Meter } from "@/ui/pets/Meter/Meter";
import { ConfirmDialog } from "./ConfirmDialog";
import { EmptyState } from "./EmptyState";
import { Sheet } from "./Sheet";
import { ToastProvider, useToast } from "./toast/ToastProvider";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
    (this.querySelector("button, input") as HTMLElement | null)?.focus();
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
});

afterEach(() => {
  vi.useRealTimers();
  document.body.style.overflow = "";
});

function Trigger({ onUndo = () => {} }: Readonly<{ onUndo?: () => void }>) {
  const toast = useToast();
  return (
    <>
      <button onClick={() => toast.show("Saved")}>save</button>
      <button
        onClick={() =>
          toast.show("Removed", { action: { label: "Undo", onAction: onUndo } })
        }
      >
        remove
      </button>
    </>
  );
}

describe("Meter", () => {
  it("exposes a 1 to 5 meter", () => {
    render(<Meter label="Energy" value={3} />);

    const meter = screen.getByRole("meter", { name: "Energy" });

    expect(meter).toHaveAttribute("aria-valuenow", "3");
    expect(meter).toHaveAttribute("aria-valuemin", "1");
    expect(meter).toHaveAttribute("aria-valuemax", "5");
  });
});

describe("Skeleton", () => {
  it("drops the shimmer under reduced motion", () => {
    const css = readFileSync(
      join(__dirname, "../primitives/Skeleton.module.css"),
      "utf8",
    );

    expect(css).toMatch(
      /prefers-reduced-motion: reduce\)\s*{\s*\.skeleton\s*{\s*animation: none/,
    );
  });
});

describe("Toast", () => {
  it("announces in a polite live region", () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByText("save"));

    const region = screen.getByText("Saved").closest("[aria-live]");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveAttribute("role", "status");
  });

  it("dismisses itself after 5 seconds", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText("save"));

    act(() => vi.advanceTimersByTime(4999));
    expect(screen.getByText("Saved")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2));

    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
  });

  it("stacks at most three, dropping the oldest", () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );

    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByText("save"));

    expect(screen.getAllByText("Saved")).toHaveLength(3);
  });

  it("runs the action and dismisses", () => {
    const onUndo = vi.fn();
    render(
      <ToastProvider>
        <Trigger onUndo={onUndo} />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText("remove"));

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));

    expect(onUndo).toHaveBeenCalledOnce();
    expect(screen.queryByText("Removed")).not.toBeInTheDocument();
  });
});

describe("ConfirmDialog", () => {
  function Harness({ typeToConfirm }: Readonly<{ typeToConfirm?: string }>) {
    return (
      <ConfirmDialog
        open
        title="Delete?"
        description="Gone for good."
        confirmLabel="Delete"
        typeToConfirm={typeToConfirm}
        onConfirm={() => {}}
        onCancel={onCancel}
      />
    );
  }
  const onCancel = vi.fn();

  it("moves focus into the dialog and cancels on Esc", () => {
    onCancel.mockClear();
    render(<Harness />);
    const dialog = screen.getByRole("dialog", { name: "Delete?" });

    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    fireEvent(dialog, new Event("cancel", { cancelable: true }));

    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("restores focus to the trigger on close", () => {
    const { rerender } = render(
      <>
        <button>trigger</button>
        <ConfirmDialog
          open={false}
          title="T"
          description="D"
          confirmLabel="Ok"
          onConfirm={() => {}}
          onCancel={() => {}}
        />
      </>,
    );
    const trigger = screen.getByText("trigger");
    trigger.focus();

    rerender(
      <>
        <button>trigger</button>
        <ConfirmDialog
          open
          title="T"
          description="D"
          confirmLabel="Ok"
          onConfirm={() => {}}
          onCancel={() => {}}
        />
      </>,
    );
    expect(trigger).not.toHaveFocus();
    rerender(
      <>
        <button>trigger</button>
        <ConfirmDialog
          open={false}
          title="T"
          description="D"
          confirmLabel="Ok"
          onConfirm={() => {}}
          onCancel={() => {}}
        />
      </>,
    );

    expect(trigger).toHaveFocus();
  });

  it("keeps confirm disabled until the phrase is typed", () => {
    render(<Harness typeToConfirm="delete" />);
    const confirm = screen.getByRole("button", { name: "Delete" });

    expect(confirm).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Type delete to confirm"), {
      target: { value: "delete" },
    });

    expect(confirm).toBeEnabled();
  });
});

describe("Sheet", () => {
  it("locks body scroll, closes on Esc and scrim, and unlocks", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Sheet open title="Filters" onClose={onClose}>
        body
      </Sheet>,
    );
    const dialog = screen.getByRole("dialog", { name: "Filters" });

    expect(document.body.style.overflow).toBe("hidden");
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(2);

    rerender(
      <Sheet open={false} title="Filters" onClose={onClose}>
        body
      </Sheet>,
    );
    expect(document.body.style.overflow).toBe("");
  });

  it("closes on a fast downward touch drag", () => {
    const onClose = vi.fn();
    const { container } = render(
      <Sheet open title="Filters" onClose={onClose}>
        body
      </Sheet>,
    );
    const grip = container.querySelector("[aria-hidden='true']") as HTMLElement;
    grip.setPointerCapture = () => {};

    fireEvent.pointerDown(grip, { pointerType: "touch", clientY: 0 });
    fireEvent.pointerUp(grip, { pointerType: "touch", clientY: 200 });

    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe("EmptyState", () => {
  it("shows one sentence and one action", () => {
    const onClick = vi.fn();
    render(
      <EmptyState message="Nothing here." action={{ label: "Go", onClick }} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Go" }));

    expect(screen.getByText("Nothing here.")).toBeInTheDocument();
    expect(onClick).toHaveBeenCalledOnce();
  });
});
