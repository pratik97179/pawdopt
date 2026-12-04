import Link from 'next/link';

/** Placeholder for screens not built yet; keeps rail links working. */
export function ComingSoon({ title, note }: { title: string; note: string }) {
  return (
    <>
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 600,
          fontSize: 'var(--fluid-heading-page)',
          lineHeight: 1.1,
        }}
      >
        {title}
      </h1>
      <div
        style={{
          padding: 'var(--space-10) var(--space-6)',
          border: 'var(--border-empty-dashed)',
          borderRadius: 'var(--radius-list-card)',
          textAlign: 'center',
          color: 'var(--text-muted)',
        }}
      >
        <p className="heading-panel" style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-1_5)' }}>
          Still being built
        </p>
        <p style={{ marginBottom: 'var(--space-4)' }}>{note}</p>
        <Link href="/home" style={{ fontWeight: 800 }}>
          Back to pets
        </Link>
      </div>
    </>
  );
}
