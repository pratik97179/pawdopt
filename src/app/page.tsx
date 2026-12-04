'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Doodles } from '@/components/Doodles';
import { Logo } from '@/components/Logo';
import styles from './splash.module.css';

const SPLASH_MS = 2600;

export default function Splash() {
  const router = useRouter();

  useEffect(() => {
    router.prefetch('/login');
    const t = setTimeout(() => router.replace('/login'), SPLASH_MS);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <main className={styles.splash}>
      <Doodles />
      <div className={styles.float}>
        <div className={styles.pop}>
          <Logo size="var(--size-logo-hero)" className={styles.logo} />
        </div>
      </div>
      <h1 className={styles.wordmark}>pawdopt</h1>
      <p className={styles.tagline}>Every paw deserves a porch.</p>
      <div className={styles.paws} role="status" aria-label="Loading">
        <span />
        <span />
        <span />
      </div>
      <Link href="/login" replace className={styles.skip}>
        Skip
      </Link>
    </main>
  );
}
