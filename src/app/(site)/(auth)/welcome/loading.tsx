import { WelcomeForm } from "@/ui/features/auth/WelcomeForm";
import { PageGrid } from "@/ui/features/layout/PageGrid";
import { LoadingTransition } from "@/ui/system/foundations/motion/ViewTransition";
import { submitWelcome } from "./actions";

/** The welcome form while the user's name loads. */
export default function Loading() {
  return (
    <LoadingTransition>
      <PageGrid>
        <div inert>
          <WelcomeForm defaultName={null} next="/" action={submitWelcome} />
        </div>
      </PageGrid>
    </LoadingTransition>
  );
}
