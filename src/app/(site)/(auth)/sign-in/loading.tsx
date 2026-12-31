import { SignInForm } from "@/ui/features/auth/SignInForm";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { LoadingTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { requestSignInLink } from "./actions";

/** The sign-in form itself: nothing on it has to be waited for. */
export default function Loading() {
  return (
    <LoadingTransition>
      <PageGrid>
        <div inert>
          <SignInForm next="/" action={requestSignInLink} />
        </div>
      </PageGrid>
    </LoadingTransition>
  );
}
