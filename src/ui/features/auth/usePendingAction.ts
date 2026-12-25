"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { ACTION_PARAM } from "./pendingAction";

/**
 * Runs a gated action once when the page is opened with `?action=<name>`, then clears the parameter.
 * @param name action this page can replay
 * @param run the action to perform; it should be safe to call once per landing
 */
export function usePendingAction(name: string, run: () => void): void {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const latest = useRef(run);
  const done = useRef(false);

  useEffect(() => {
    latest.current = run;
  });

  const requested = params.get(ACTION_PARAM);
  useEffect(() => {
    if (requested !== name || done.current) return;
    done.current = true;
    latest.current();
    const rest = new URLSearchParams(params.toString());
    rest.delete(ACTION_PARAM);
    const query = rest.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }, [requested, name, params, pathname, router]);
}
