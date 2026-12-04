'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import styles from './AuthForm.module.css';
import { SocialSignIn } from './SocialSignIn';

type Mode = 'login' | 'register';

const COPY: Record<Mode, { title: string; lede: string; submit: string }> = {
  login: { title: 'Welcome back', lede: 'Your saved pets missed you.', submit: 'Log in with email' },
  register: { title: 'Join the pack', lede: 'It takes a minute. Tails will wag.', submit: 'Create account with email' },
};

/**
 * Login / register form. Mock-data phase: submitting goes straight to home.
 * Real authentication arrives with the backend.
 */
export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const copy = COPY[mode];

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    router.push('/home');
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div>
        <h2 className={styles.title}>{copy.title}</h2>
        <p className={styles.lede}>{copy.lede}</p>
      </div>

      <SocialSignIn />

      {mode === 'register' && (
        <label className={styles.field}>
          Full name
          <input name="name" type="text" autoComplete="name" required placeholder="Mira Sen" />
        </label>
      )}
      <label className={styles.field}>
        Email
        <input name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      </label>
      <label className={styles.field}>
        Password
        <input
          name="password"
          type="password"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          required
          minLength={mode === 'register' ? 8 : undefined}
          placeholder={mode === 'register' ? 'At least 8 characters' : '••••••••'}
        />
      </label>

      {mode === 'register' ? (
        <label className={styles.check}>
          <input type="checkbox" name="foster" /> I&apos;m open to fostering too
        </label>
      ) : (
        <Link href="/login" className={styles.forgot}>
          Forgot password?
        </Link>
      )}

      <button type="submit" className={`${styles.submit} ${styles.submitSecondary}`}>
        {copy.submit}
      </button>
    </form>
  );
}
