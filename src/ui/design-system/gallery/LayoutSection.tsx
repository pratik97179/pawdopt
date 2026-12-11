import { Breadcrumbs } from "@/ui/features/layout/Breadcrumbs";
import { MobileActionBar } from "@/ui/features/layout/MobileActionBar";
import { PageGrid, type GridLayout } from "@/ui/features/layout/PageGrid";
import { StickyPanel } from "@/ui/features/layout/StickyPanel";
import { TabBar } from "@/ui/features/layout/TabBar";
import { TopNav } from "@/ui/features/layout/TopNav";
import { Action } from "@/ui/system/primitives/Action/Action";
import styles from "./gallery.module.css";
import { Section } from "./Section";

const layouts: readonly GridLayout[] = ["5/7", "7/5", "4/8"];

/** TopNav, TabBar, PageGrid spans, StickyPanel, MobileActionBar and Breadcrumbs. */
export function LayoutSection() {
  return (
    <Section title="Layout">
      <div className={styles.matrix}>
        <span className={styles.value}>
          TopNav and TabBar (resize to compare)
        </span>
        <div className={styles.preview}>
          <TopNav />
          <TabBar />
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>PageGrid spans</span>
        {layouts.map((layout) => (
          <PageGrid key={layout} layout={layout}>
            <div className={styles.cell}>{layout.split("/")[0]}</div>
            <div className={styles.cell}>{layout.split("/")[1]}</div>
          </PageGrid>
        ))}
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>StickyPanel</span>
        <StickyPanel label="Apply">
          <p className="type-headline">Adoption fee</p>
          <Action fit="fill">Apply to adopt</Action>
        </StickyPanel>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>MobileActionBar (below bp-compact)</span>
        <div className={styles.preview}>
          <MobileActionBar label="Apply">
            <span className="type-headline">Fee 2,500</span>
            <Action>Apply to adopt</Action>
          </MobileActionBar>
        </div>
      </div>
      <div className={styles.matrix}>
        <span className={styles.value}>Breadcrumbs</span>
        <Breadcrumbs
          items={[
            { label: "Discover", href: "/" },
            { label: "Dogs", href: "/pets" },
            { label: "Juniper" },
          ]}
        />
      </div>
    </Section>
  );
}
