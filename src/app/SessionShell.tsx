import { auth } from "@/composition/auth";
import { AppShell } from "@/ui/design-system/layout/AppShell";
import { signOutAction } from "./signOutAction";

/** AppShell that reads the session so the nav shows the account menu when signed in. */
export async function SessionShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = (await auth())?.user;
  const account = user?.id
    ? {
        name: user.name || user.email || "Account",
        role: user.role ?? null,
        signOutAction,
      }
    : undefined;
  return <AppShell account={account}>{children}</AppShell>;
}
