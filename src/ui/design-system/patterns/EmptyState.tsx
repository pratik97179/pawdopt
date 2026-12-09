import { Button } from "../primitives/Button";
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
          <Button href={action.href} variant="secondary">
            {action.label}
          </Button>
        ) : (
          <Button onClick={action.onClick} variant="secondary">
            {action.label}
          </Button>
        ))}
    </div>
  );
}
