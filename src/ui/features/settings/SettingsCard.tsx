"use client";

import { useActionState, useEffect, useState, type ReactNode } from "react";
import type { Area } from "@/application/ports/AreaRepository";
import { BIO_MAX_LENGTH } from "@/domain/user/Bio";
import { Dropdown } from "@/ui/system/compositions/Dropdown/Dropdown";
import { Field } from "@/ui/system/compositions/Field/Field";
import { toast } from "@/ui/system/compositions/Toaster/toast";
import { Action } from "@/ui/system/primitives/Action/Action";
import { Badge } from "@/ui/system/primitives/Badge/Badge";
import { Switch } from "@/ui/system/primitives/Switch/Switch";
import { TextArea } from "@/ui/system/primitives/TextArea/TextArea";
import { TextInput } from "@/ui/system/primitives/TextInput/TextInput";
import { INITIAL_SETTINGS_STATE, type SettingsState } from "./settingsState";
import styles from "./SettingsCard.module.css";

export const SAVED_COPY = "Saved. This is how others see you now.";

type Details = Readonly<{
  name: string;
  isFoster: boolean;
  bio: string;
  areaId: string | null;
}>;

type Props = Readonly<{
  details: Details;
  email: string;
  areas: readonly Area[];
  save: (previous: SettingsState, formData: FormData) => Promise<SettingsState>;
  photo: ReactNode;
  children: ReactNode;
}>;

/**
 * The signed-in user's card: how others see them on top, redrawn as they
 * type, the details they can change, and more panels below.
 * @param details the saved details
 * @param email the address they sign in with
 * @param areas neighbourhoods to choose from
 * @param save server action that saves the details
 * @param photo their photo, changed on its own
 * @param children panels for their home and account actions
 */
export function SettingsCard({
  details,
  email,
  areas,
  save,
  photo,
  children,
}: Props) {
  const [state, submit, pending] = useActionState(save, INITIAL_SETTINGS_STATE);
  const [draft, setDraft] = useState(details);
  const [refused, setRefused] = useState<Details | null>(null);

  useEffect(() => {
    if (state.status === "saved") toast(SAVED_COPY);
  }, [state]);

  const edit = (patch: Partial<Details>) => setDraft({ ...draft, ...patch });
  const shownName = draft.name.trim() || details.name;
  const changed =
    draft.name.trim() !== details.name ||
    draft.bio.trim() !== details.bio ||
    draft.areaId !== details.areaId ||
    draft.isFoster !== details.isFoster;
  const errorFor = (field: "name" | "bio" | "areaId") =>
    state.status === "invalid" && refused && draft[field] === refused[field]
      ? state.fieldErrors[field]
      : undefined;
  const area = areas.find(({ id }) => id === draft.areaId);

  return (
    <div className={styles.card}>
      <header className={styles.head}>
        {photo}
        <div className={styles.who}>
          <p className={styles.name}>{shownName}</p>
          <p className={styles.email}>{email}</p>
          {(area || draft.isFoster) && (
            <p className={styles.where}>
              {area?.name}
              {draft.isFoster && (
                <span className={styles.tag}>
                  <Badge tone="positive" icon="paw">
                    Foster
                  </Badge>
                </span>
              )}
            </p>
          )}
        </div>
      </header>
      <form
        action={(formData) => {
          setRefused(draft);
          submit(formData);
        }}
        className={styles.panel}
        noValidate
      >
        <Field label="Your name" error={errorFor("name")}>
          <TextInput
            name="name"
            autoComplete="name"
            value={draft.name}
            onChange={(event) => edit({ name: event.target.value })}
          />
        </Field>
        <Field
          label="About you"
          hint={`Shown with the pets you list. ${draft.bio.length} of ${BIO_MAX_LENGTH}`}
          error={errorFor("bio")}
        >
          <TextArea
            name="bio"
            rows={3}
            maxLength={BIO_MAX_LENGTH}
            placeholder="Who you are, and the pets you've lived with"
            value={draft.bio}
            onValueChange={(bio) => edit({ bio })}
          />
        </Field>
        <Field
          label="Your area"
          hint="Your pets appear here on the map. Others never see your address."
          error={errorFor("areaId")}
        >
          <Dropdown
            name="areaId"
            choices={[
              { value: "", label: "Choose your area", disabled: true },
              ...areas.map(({ id, name }) => ({ value: id, label: name })),
            ]}
            value={draft.areaId ?? ""}
            onValueChange={(areaId) => edit({ areaId })}
          />
        </Field>
        <Switch
          name="isFoster"
          label="I foster pets"
          hint="Shows a Foster tag next to your name."
          checked={draft.isFoster}
          onCheckedChange={(isFoster) => edit({ isFoster })}
        />
        <Action
          type="submit"
          fit="fill"
          pending={pending}
          disabled={!changed && !pending}
        >
          Save changes
        </Action>
      </form>
      {children}
    </div>
  );
}
