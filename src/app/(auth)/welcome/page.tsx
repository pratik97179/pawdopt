import type { Metadata } from "next";
import { auth } from "@/composition/auth";
import { safeNextPath } from "@/domain/user/NextPath";
import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { WelcomeForm } from "@/ui/features/auth/WelcomeForm";
import { submitWelcome } from "./actions";

export const metadata: Metadata = { title: "Welcome" };

type SearchParams = Promise<{ next?: string }>;

/** Onboarding page where a new user picks adopter or shelter and confirms their name. */
export default async function WelcomePage({
  searchParams,
}: Readonly<{ searchParams: SearchParams }>) {
  const [{ next }, session] = await Promise.all([searchParams, auth()]);
  return (
    <PageGrid>
      <WelcomeForm
        defaultName={session?.user?.name ?? ""}
        next={safeNextPath(next)}
        action={submitWelcome}
      />
    </PageGrid>
  );
}
