import { CompositionShowcases } from "@/ui/system/showcase/CompositionShowcases";
import { PrimitiveShowcases } from "@/ui/system/showcase/PrimitiveShowcases";
import { ColorSection } from "./ColorSection";
import { FeedbackSection } from "./FeedbackSection";
import styles from "./gallery.module.css";
import { IconsSection } from "./IconsSection";
import { LayoutSection } from "./LayoutSection";
import { MotionSection } from "./MotionSection";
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
      <PrimitiveShowcases />
      <CompositionShowcases />
      <ValueSection
        title="Layout and fonts"
        categories={["grid", "size", "bp", "font"]}
      />
      <ValueSection title="Component tokens" categories={["button", "deck"]} />
      <h2 className="type-title-2">Not yet replaced</h2>
      <p>Old components, each deleted by its migration step (SPEC §11).</p>
      <FeedbackSection />
      <LayoutSection />
    </main>
  );
}
