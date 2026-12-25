"use client";

import { useOptimistic, useState, useTransition } from "react";
import type { CriteriaAnswers } from "@/domain/matching/criteria";
import { CriteriaSentence } from "@/ui/features/discover/CriteriaSentence";
import { toast } from "@/ui/system/compositions/Toaster/toast";
import { Text } from "@/ui/system/primitives/Text/Text";
import type { HomeResult } from "./settingsState";
import styles from "./SettingsCard.module.css";

/**
 * The user's home in Discover's own sentence. Each change saves at once, as
 * it does on Discover, and both show the same answers.
 * @param answers the saved answers
 * @param save stores all three answers
 */
export function HomeCard({
  answers,
  save,
}: Readonly<{
  answers: CriteriaAnswers;
  save: (answers: CriteriaAnswers) => Promise<HomeResult>;
}>) {
  const [saved, setSaved] = useState(answers);
  const [shown, show] = useOptimistic(saved);
  const [, start] = useTransition();

  const change = (patch: Partial<CriteriaAnswers>) =>
    start(async () => {
      const next = { ...shown, ...patch };
      show(next);
      const result = await save(next).catch(() => null);
      if (result?.ok) setSaved(next);
      else toast(result?.message ?? "Your home didn't save. Try again.");
    });

  return (
    <section className={styles.panel} aria-labelledby="home-title">
      <h2 id="home-title" className={styles.panelTitle}>
        Your home
      </h2>
      <CriteriaSentence value={shown} onValueChange={change} />
      <Text as="p" role="caption" tone="ink-soft">
        Discover uses this to find pets that fit. Changes save as you make them.
      </Text>
    </section>
  );
}
