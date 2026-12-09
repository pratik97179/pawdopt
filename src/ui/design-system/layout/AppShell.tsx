import type { ReactNode } from "react";
import type { NavAccount } from "./navAccount";
import styles from "./AppShell.module.css";
import { TabBar } from "./TabBar";
import { TopNav } from "./TopNav";

/** Page chrome shared by every route: skip link, TopNav, main landmark and TabBar. */
export function AppShell({
  children,
  account,
}: Readonly<{ children: ReactNode; account?: NavAccount }>) {
  return (
    <>
      <a href="#content" className={styles.skip}>
        Skip to content
      </a>
      <TopNav account={account} />
      <main id="content" className={styles.main}>
        {children}
      </main>
      <TabBar />
    </>
  );
}
