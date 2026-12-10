import type { ComponentProps } from "react";
import { TextInput } from "@/ui/system/primitives/TextInput/TextInput";
import { Field, type FieldProps } from "./Field";

type Props = FieldProps & Omit<ComponentProps<typeof TextInput>, "id">;

/** Single-line input with a visible label, optional hint and error. */
export function TextField({ label, hint, error, id, ...input }: Props) {
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(aria) => <TextInput {...input} {...aria} />}
    </Field>
  );
}
