import Link from 'next/link';
import { Doodles } from './Doodles';
import { PetPortrait } from './PetPortrait';
import styles from './HeroBanner.module.css';

type Props = {
  eyebrow: string;
  title: string;
  body: string;
  cta: { href: string; label: string };
};

/** Pastel banner with doodles, one action and a pet on a 3D floor. */
export function HeroBanner({ eyebrow, title, body, cta }: Props) {
  return (
    <section className={styles.hero}>
      <Doodles />
      <div className={styles.text}>
        <span className={styles.eyebrow}>{eyebrow}</span>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.body}>{body}</p>
        <Link href={cta.href} className={styles.cta}>
          {cta.label}
        </Link>
      </div>
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.floor} />
        <PetPortrait
          species="dog"
          look={{ coat: 'illo-fur-cream', ear: 'illo-fur-charcoal' }}
          size="10rem"
          className={styles.pet}
        />
      </div>
    </section>
  );
}
