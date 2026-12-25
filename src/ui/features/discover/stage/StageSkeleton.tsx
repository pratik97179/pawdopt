import { Placeholder } from "@/ui/system/primitives/Placeholder/Placeholder";
import { StageLayout } from "./StageLayout";
import styles from "./StageSkeleton.module.css";
import { units } from "./units";

const ANSWERS = [300, 210, 250, 260] as const;

/** A photo still to come, where the pet will stand. */
export function BlankPet() {
  return (
    <div className={styles.photo}>
      <Placeholder height="100%" round="photo" />
    </div>
  );
}

/** A name and buttons still to come. */
export function BlankName() {
  return (
    <div className={styles.name}>
      <Placeholder width={units(220)} height={units(68)} />
      <Placeholder width={units(250)} height={units(88)} round="card" />
      <div className={styles.acts}>
        <Placeholder width={units(52)} height={units(52)} round="circle" />
        <Placeholder width={units(52)} height={units(52)} round="circle" />
      </div>
    </div>
  );
}

/** The large Discover page while the first matches load: the board as it is, its contents to come. */
export function StageSkeleton() {
  return (
    <StageLayout
      answers={
        <div className={styles.answers} role="status" aria-label="Loading pets">
          {ANSWERS.map((width) => (
            <div key={width} className={styles.answer}>
              <Placeholder width={units(92)} height={units(92)} round="circle" />
              <Placeholder width={units(width)} height={units(44)} />
            </div>
          ))}
        </div>
      }
      pet={<BlankPet />}
      name={<BlankName />}
    />
  );
}
