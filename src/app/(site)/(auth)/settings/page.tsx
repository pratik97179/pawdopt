import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOutAction } from "@/app/signOutAction";
import { auth, getActor } from "@/composition/auth";
import { loadOwnRecord } from "@/composition/user";
import { SignOutRow } from "@/ui/features/auth/SignOutRow";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { SettingsCard } from "@/ui/features/settings/SettingsCard";
import styles from "@/ui/features/settings/SettingsCard.module.css";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { saveSettings } from "./actions";

export const metadata: Metadata = { title: "Settings" };

/** The user's own details and account actions. */
export default async function SettingsPage() {
  const [session, record] = await Promise.all([
    auth(),
    getActor().then(loadOwnRecord),
  ]);
  if (!record) redirect("/sign-in?next=%2Fsettings");
  return (
    <PageTransition>
      <PageGrid>
        <div className={styles.page}>
          <h1 className="type-title-1">Settings</h1>
          <SettingsCard
            name={record.name ?? ""}
            email={session?.user?.email ?? ""}
            isFoster={record.isFoster}
            save={saveSettings}
          >
            <form action={signOutAction}>
              <SignOutRow />
            </form>
          </SettingsCard>
        </div>
      </PageGrid>
    </PageTransition>
  );
}
