import type { ReactNode } from "react";
import type { NavAccount } from "./navAccount";
import styles from "./AppShell.module.css";
import { ScrollBar } from "./ScrollBar";
import { TabBar } from "./TabBar";
import { TopNav } from "./TopNav";

/**
 * Page chrome shared by every route: skip link, TopNav, main landmark and TabBar.
 * The shell is a column at least one viewport tall; a page whose content holds a
 * PageGrid with `fill` is held to exactly one viewport and never scrolls.
 */
export function AppShell({
  children,
  account,
}: Readonly<{ children: ReactNode; account?: NavAccount }>) {
  return (
    <div className={styles.shell}>
      <a href="#content" className={styles.skip}>
        Skip to content
      </a>
      <TopNav account={account} />
      <main id="content" className={styles.main}>
        {children}
      </main>
      <TabBar account={account} />
      <ScrollBar />
    </div>
  );
}
