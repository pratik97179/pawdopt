import type { Metadata } from "next";
import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { Button } from "@/ui/design-system/primitives/Button";
import { signOutAction } from "../../signOutAction";

export const metadata: Metadata = { title: "Settings" };

/** Settings landing; account preferences arrive later. */
export default function SettingsPage() {
  return (
    <PageGrid>
      <h1 className="type-title-1">Settings</h1>
      <form action={signOutAction}>
        <Button type="submit" variant="secondary">
          Sign out
        </Button>
      </form>
    </PageGrid>
  );
}
