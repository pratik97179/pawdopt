import { SessionShell } from "@/app/SessionShell";

/** Shell for sign-in and onboarding pages. */
export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <SessionShell>{children}</SessionShell>;
}
