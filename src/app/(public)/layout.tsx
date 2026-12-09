import { SessionShell } from "@/app/SessionShell";

/** Shell for public pages. */
export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <SessionShell>{children}</SessionShell>;
}
