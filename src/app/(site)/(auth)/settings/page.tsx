import type { Metadata } from "next";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { SignOutButton } from "@/ui/features/auth/SignOutButton";
import { signOutAction } from "@/app/signOutAction";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";

export const metadata: Metadata = { title: "Settings" };

/** Settings landing; account preferences arrive later. */
export default function SettingsPage() {
  return (
    <PageTransition>
      <PageGrid>
        <h1 className="type-title-1">Settings</h1>
        <form action={signOutAction}>
          <SignOutButton />
        </form>
      </PageGrid>
    </PageTransition>
  );
}
