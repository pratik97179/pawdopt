import { useCallback, useRef, useState } from "react";

type Controllable<T> = Readonly<{
  value: T | undefined;
  defaultValue: T;
  onChange?: (next: T) => void;
}>;

/**
 * One state that is either owned by the parent (`value` given) or kept here
 * (`defaultValue` only). Every stateful system component reads its state
 * through this, so controlled and uncontrolled use behave the same.
 * @param value the parent's value; `undefined` leaves the state to this hook
 * @param defaultValue starting value when uncontrolled
 * @param onChange told about every change, in both modes
 * @returns the current value and a setter that skips unchanged values
 */
export function useControllable<T>({
  value,
  defaultValue,
  onChange,
}: Controllable<T>): readonly [T, (next: T) => void] {
  const [own, setOwn] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : own;
  const latest = useRef({ current, controlled, onChange });
  latest.current = { current, controlled, onChange };

  const set = useCallback((next: T) => {
    const { current, controlled, onChange } = latest.current;
    if (Object.is(next, current)) return;
    if (!controlled) setOwn(next);
    onChange?.(next);
  }, []);

  return [current, set] as const;
}
