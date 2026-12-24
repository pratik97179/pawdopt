import { Icon } from "@/ui/system/primitives/Icon/Icon";
import { Spinner } from "@/ui/system/primitives/Spinner/Spinner";
import rows from "./AccountRow.module.css";

/**
 * Icon and words of a sign-out row; the icon turns into a loader in place.
 * @param busy true while the session is ending
 */
export function SignOutLabel({ busy }: Readonly<{ busy: boolean }>) {
  return (
    <>
      <span className={rows.glyph} aria-hidden="true">
        <Icon name="log-out" size={20} />
        <Spinner size="small" />
      </span>
      {busy ? "Signing out…" : "Sign out"}
    </>
  );
}
