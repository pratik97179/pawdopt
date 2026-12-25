import { useId } from "react";
import { STORY_MAX_LENGTH } from "@/domain/pet/listingLimits";
import ask from "./ask.module.css";
import type { StepProps } from "./stepProps";
import styles from "./StoryStep.module.css";

/** The pet's story, written on the back of its print. */
export function StoryStep({ draft, errors, onEdit }: StepProps) {
  const id = useId();
  const { story } = draft;
  return (
    <div
      className={styles.back}
      data-field="story"
      data-invalid={errors.story ? true : undefined}
    >
      <label htmlFor={id} className={ask.question}>
        What they love, what scares them, why they need a home
      </label>
      <textarea
        id={id}
        className={styles.story}
        rows={4}
        maxLength={STORY_MAX_LENGTH}
        placeholder="Start writing here"
        aria-invalid={errors.story ? true : undefined}
        aria-describedby={errors.story ? `${id}-error` : `${id}-left`}
        value={story}
        onChange={(event) => onEdit({ story: event.currentTarget.value })}
      />
      <p id={`${id}-left`} className={styles.left}>
        {STORY_MAX_LENGTH - story.length} characters left
      </p>
      {errors.story && (
        <p id={`${id}-error`} className={ask.error}>
          {errors.story}
        </p>
      )}
    </div>
  );
}
