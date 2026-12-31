import { getSession } from "@/composition/auth";
import { profilePhotoUrl } from "@/domain/user/profilePhoto";
import { AppShell } from "@/ui/features/layout/AppShell";
import { signOutAction } from "./signOutAction";

/** AppShell that reads the session so the nav shows the account menu when signed in. */
export async function SessionShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = (await getSession())?.user;
  const account = user?.id
    ? {
        name: user.name || user.email || "Account",
        photo: profilePhotoUrl(user.photoKey),
        signOutAction,
      }
    : undefined;
  return <AppShell account={account}>{children}</AppShell>;
}
