import { ColorSection } from "./ColorSection";
import { FeedbackSection } from "./FeedbackSection";
import styles from "./gallery.module.css";
import { FormsSection } from "./FormsSection";
import { IconsSection } from "./IconsSection";
import { LayoutSection } from "./LayoutSection";
import { MotionSection } from "./MotionSection";
import { PrimitivesSection } from "./PrimitivesSection";
import { RadiusSection, ShadowSection, SpaceSection } from "./ScaleSections";
import { TypeSection } from "./TypeSection";
import { ValueSection } from "./ValueSection";

/** Every design token rendered on one page. */
export function DesignSystemGallery() {
  return (
    <main className={styles.page}>
      <h1 className="type-title-1">Design system</h1>
      <ColorSection />
      <TypeSection />
      <SpaceSection />
      <RadiusSection />
      <ShadowSection />
      <MotionSection />
      <IconsSection />
      <PrimitivesSection />
      <FormsSection />
      <FeedbackSection />
      <LayoutSection />
      <ValueSection
        title="Layout and fonts"
        categories={["grid", "size", "bp", "font"]}
      />
      <ValueSection title="Component tokens" categories={["button", "deck"]} />
    </main>
  );
}
