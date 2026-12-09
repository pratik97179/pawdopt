import { AppShell } from "@/ui/design-system/layout/AppShell";

/** Shell for sign-in and onboarding pages. */
export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <AppShell>{children}</AppShell>;
}
