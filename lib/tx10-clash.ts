"use client";

import { useSyncExternalStore } from "react";

export const LENA_AR_KEY = "lena_tx10_ar";
export const CALEB_AR_KEY = "caleb_tx10_ar";
export const CLASH_SCORED_KEY = "tx10_clash_scored";

const OPEN = { scored: false, lenaAr: 1340, calebAr: 1410, lenaMatch: 92 };
const SCORED = { scored: true, lenaAr: 1380, calebAr: 1380, lenaMatch: 94 };

export type Tx10Clash = typeof OPEN;

export function readTx10Clash(): Tx10Clash {
  if (typeof window === "undefined") return OPEN;
  try {
    return window.localStorage.getItem(CLASH_SCORED_KEY) === "true" ? SCORED : OPEN;
  } catch {
    return OPEN;
  }
}

export function writeClashScored() {
  window.localStorage.setItem(LENA_AR_KEY, "1380");
  window.localStorage.setItem(CALEB_AR_KEY, "1380");
  window.localStorage.setItem(CLASH_SCORED_KEY, "true");
  window.dispatchEvent(new Event("tx10-clash"));
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("tx10-clash", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("tx10-clash", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function useTx10Clash() {
  return useSyncExternalStore(subscribe, readTx10Clash, () => OPEN);
}
