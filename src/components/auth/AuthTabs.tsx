'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './AuthForm.module.css';

const TABS = [
  { href: '/login', label: 'Log in' },
  { href: '/register', label: 'Register' },
];

/** Segmented control switching between the login and register routes. */
export function AuthTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Account" className={styles.tabs}>
      {TABS.map((t) => {
        const current = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            replace
            className={`${styles.tab} ${current ? styles.tabCurrent : ''}`}
            aria-current={current ? 'page' : undefined}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
