import { Rail } from '@/components/Rail';
import styles from './shell.module.css';

/** App shell: floating rail beside the content column. */
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.shell}>
      <Rail />
      <main className={styles.content}>{children}</main>
    </div>
  );
}
