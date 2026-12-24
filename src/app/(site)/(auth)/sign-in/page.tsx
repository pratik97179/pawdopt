import type { Metadata } from "next";
import { safeNextPath } from "@/domain/user/NextPath";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { SignInForm } from "@/ui/features/auth/SignInForm";
import { signInErrorCopy } from "@/ui/features/auth/signInError";
import { requestSignInLink } from "./actions";
import { PageTransition } from "@/ui/system/foundations/motion/ViewTransition";

export const metadata: Metadata = { title: "Sign in" };

type SearchParams = Promise<{ next?: string; error?: string }>;

/** Sign-in page: Google and an emailed magic link. */
export default async function SignInPage({
  searchParams,
}: Readonly<{ searchParams: SearchParams }>) {
  const { next, error } = await searchParams;
  return (
    <PageTransition>
      <PageGrid>
        <SignInForm
          next={safeNextPath(next)}
          notice={signInErrorCopy(error)}
          action={requestSignInLink}
        />
      </PageGrid>
    </PageTransition>
  );
}
