import type { Metadata } from "next";
import { getSession } from "@/composition/auth";
import { safeNextPath } from "@/domain/user/NextPath";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { WelcomeForm } from "@/ui/features/auth/WelcomeForm";
import { submitWelcome } from "./actions";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";

export const metadata: Metadata = { title: "Welcome" };

type SearchParams = Promise<{ next?: string }>;

/** Onboarding page where a new user confirms their name and whether they foster. */
export default async function WelcomePage({
  searchParams,
}: Readonly<{ searchParams: SearchParams }>) {
  const [{ next }, session] = await Promise.all([searchParams, getSession()]);
  return (
    <PageTransition>
      <PageGrid>
        <WelcomeForm
          defaultName={session?.user?.name ?? ""}
          next={safeNextPath(next)}
          action={submitWelcome}
        />
      </PageGrid>
    </PageTransition>
  );
}
