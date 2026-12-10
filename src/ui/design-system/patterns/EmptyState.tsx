import { Action } from "@/ui/system/primitives/Action/Action";
import styles from "./EmptyState.module.css";

type Action = Readonly<
  { label: string } & (
    | { href: string; onClick?: undefined }
    | { href?: undefined; onClick: () => void }
  )
>;

/**
 * One sentence, an optional small photo and one action.
 * @param message The sentence shown to the user.
 * @param photo Optional decorative-but-described photo.
 * @param action Single next step.
 */
export function EmptyState({
  message,
  photo,
  action,
}: Readonly<{
  message: string;
  photo?: Readonly<{ src: string; alt: string }>;
  action?: Action;
}>) {
  return (
    <div className={styles.empty}>
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.src} alt={photo.alt} className={styles.photo} />
      )}
      <p className="type-title-3">{message}</p>
      {action &&
        (action.href !== undefined ? (
          <Action href={action.href} emphasis="secondary">
            {action.label}
          </Action>
        ) : (
          <Action onClick={action.onClick} emphasis="secondary">
            {action.label}
          </Action>
        ))}
    </div>
  );
}
