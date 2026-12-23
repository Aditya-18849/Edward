import type { Answers, Metrics } from "./assessment";

/** Passes answers already given elsewhere on the page into the quiz. In memory only; nothing is sent or stored. */
export type Prefill = { goal?: Answers["goal"]; metrics?: Metrics };
const EVENT = "xframe:prefill";

export const prefill = (detail: Prefill) => window.dispatchEvent(new CustomEvent(EVENT, { detail }));
export function onPrefill(fn: (p: Prefill) => void) {
  const listener = (e: Event) => fn((e as CustomEvent<Prefill>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
