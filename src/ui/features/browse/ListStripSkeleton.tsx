import { DoodleWord } from "@/ui/system/primitives/DoodleWord/DoodleWord";
import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { FACETS } from "./filterFacets";
import sheet from "./FilterSheet.module.css";
import styles from "./ListStrip.module.css";
import filters from "./StripFilters.module.css";

/** The paper strip with its filters named, while the pet count and the order load. */
export function ListStripSkeleton() {
  return (
    <div className={styles.strip} aria-hidden="true">
      <Placeholder width="4.5rem" height="1.5rem" />
      <div className={styles.sets}>
        <div className={sheet.entry}>
          <DoodleWord sticker="rack" tint="sage">
            Filters
          </DoodleWord>
        </div>
        {FACETS.map(({ label, sticker, tint }) => (
          <div key={label} className={filters.wide}>
            <DoodleWord sticker={sticker} tint={tint}>
              {label}
            </DoodleWord>
          </div>
        ))}
        <div className={filters.wide}>
          <DoodleWord sticker="tape-case" tint="sand">
            Distance
          </DoodleWord>
        </div>
        <div className={filters.wide}>
          <DoodleWord sticker="applications" tint="lilac">
            Reserved
          </DoodleWord>
        </div>
        <DoodleWord sticker="rosette" tint="peach">
          <Placeholder width="3.3rem" height="1.1rem" />
        </DoodleWord>
      </div>
    </div>
  );
}
