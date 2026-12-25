import { SessionShell } from "@/app/SessionShell";

/** The one shell round every page, so the nav stays put wherever the viewer goes. */
export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <SessionShell>{children}</SessionShell>;
}
