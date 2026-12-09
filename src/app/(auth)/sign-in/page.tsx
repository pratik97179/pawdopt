import type { Metadata } from "next";
import { safeNextPath } from "@/domain/user/NextPath";
import { PageGrid } from "@/ui/design-system/layout/PageGrid";
import { SignInForm } from "@/ui/features/auth/SignInForm";
import { requestSignInLink } from "./actions";

export const metadata: Metadata = { title: "Sign in" };

type SearchParams = Promise<{ next?: string; error?: string }>;

/** Sign-in page: Google and an emailed magic link. */
export default async function SignInPage({
  searchParams,
}: Readonly<{ searchParams: SearchParams }>) {
  const { next, error } = await searchParams;
  return (
    <PageGrid>
      <SignInForm
        next={safeNextPath(next)}
        linkExpired={error === "Verification"}
        action={requestSignInLink}
      />
    </PageGrid>
  );
}
