import { Placeholder } from "../Placeholder/Placeholder";
import styles from "./TextInput.module.css";

/**
 * A form control's box while its value loads. Takes a control's place in a `Field`.
 * @param width length of the value to come
 * @param tall as high as a TextArea instead of one line
 */
export function BlankControl({
  width = "45%",
  tall = false,
}: Readonly<{ width?: string; tall?: boolean }>) {
  return (
    <div className={styles.control} data-blank={tall ? "tall" : "line"}>
      <Placeholder width={width} />
    </div>
  );
}
