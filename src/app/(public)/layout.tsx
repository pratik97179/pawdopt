import { AppShell } from "@/ui/design-system/layout/AppShell";

/** Shell for public pages. */
export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <AppShell>{children}</AppShell>;
}
