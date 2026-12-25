import { useSyncExternalStore } from "react";

/** Must match the wide layout in ListPetForm.module.css. */
const QUERY = "(width >= 68.75rem)";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** Whether the screen is wide enough to show two steps side by side. */
export const useSpread = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
