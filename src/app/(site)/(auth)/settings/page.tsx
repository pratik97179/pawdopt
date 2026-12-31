import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOutAction } from "@/app/signOutAction";
import { getActor, getSession } from "@/composition/auth";
import { loadMatchCriteria } from "@/composition/criteria";
import { loadOwnProfile } from "@/composition/user";
import { DEFAULT_ANSWERS } from "@/domain/matching/criteria";
import { profilePhotoUrl } from "@/domain/user/profilePhoto";
import { SignOutRow } from "@/ui/features/auth/SignOutRow";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { HomeCard } from "@/ui/features/settings/HomeCard";
import { PhotoPicker } from "@/ui/features/settings/PhotoPicker";
import { SettingsCard } from "@/ui/features/settings/SettingsCard";
import styles from "@/ui/features/settings/SettingsCard.module.css";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { saveHome, savePhoto, saveSettings } from "./actions";

export const metadata: Metadata = { title: "Settings" };

/** The user's own details and account actions. */
export default async function SettingsPage() {
  const actor = await getActor();
  const [session, own, home] = await Promise.all([
    getSession(),
    loadOwnProfile(actor),
    loadMatchCriteria(actor),
  ]);
  if (!own) redirect("/sign-in?next=%2Fsettings");
  const { profile, areas } = own;
  const name = profile.name ?? "";
  return (
    <PageTransition>
      <PageGrid>
        <div className={styles.page}>
          <h1 className="text-title">Settings</h1>
          <SettingsCard
            details={{
              name,
              isFoster: profile.isFoster,
              bio: profile.bio,
              areaId: profile.areaId,
            }}
            email={session?.user?.email ?? ""}
            areas={areas}
            save={saveSettings}
            photo={
              <PhotoPicker
                name={name}
                src={profilePhotoUrl(profile.photoKey)}
                save={savePhoto}
              />
            }
          >
            <HomeCard answers={home ?? DEFAULT_ANSWERS} save={saveHome} />
            <form action={signOutAction} className={styles.rows}>
              <SignOutRow />
            </form>
          </SettingsCard>
        </div>
      </PageGrid>
    </PageTransition>
  );
}
