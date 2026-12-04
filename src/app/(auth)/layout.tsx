import Link from 'next/link';
import { AuthTabs } from '@/components/auth/AuthTabs';
import { Doodles } from '@/components/Doodles';
import { LogoLockup } from '@/components/Logo';
import { PetPortrait } from '@/components/PetPortrait';
import styles from './auth.module.css';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.page}>
      <section className={styles.panel}>
        <Doodles />
        <Link href="/" className={styles.brand} aria-label="Pawdopt">
          <LogoLockup />
        </Link>
        <div className={styles.copy}>
          <h1 className={styles.headline}>Someone&apos;s been waiting for you.</h1>
          <p className={styles.lede}>Meet shelter pets near you, plan a visit, and bring a friend home.</p>
        </div>
        <div className={styles.stage} aria-hidden="true">
          <div className={styles.floor} />
          <PetPortrait
            species="dog"
            look={{ coat: 'illo-fur-honey', ear: 'illo-fur-cocoa' }}
            size="11.875rem"
            className={styles.dog}
          />
          <PetPortrait
            species="cat"
            look={{ coat: 'logo-paw', ear: 'illo-cat-eye' }}
            size="10rem"
            className={styles.cat}
          />
        </div>
      </section>

      <section className={styles.formSide}>
        <div className={styles.card}>
          <AuthTabs />
          {children}
        </div>
      </section>
    </div>
  );
}
