"use client";

import { useSyncExternalStore } from "react";

export const LENA_AR_KEY = "lena_tx10_ar";
export const CALEB_AR_KEY = "caleb_tx10_ar";
export const CLASH_SCORED_KEY = "tx10_clash_scored";
export const LENA_AR_BASE = 1340;
export const CALEB_AR_BASE = 1410;
export const LENA_MATCH_BASE = 92;
export const LENA_MATCH_SCORED = 94;

const OPEN = { scored: false, lenaAr: LENA_AR_BASE, calebAr: CALEB_AR_BASE, lenaMatch: LENA_MATCH_BASE };
const SCORED = { scored: true, lenaAr: 1380, calebAr: 1380, lenaMatch: LENA_MATCH_SCORED };

export type Tx10Clash = typeof OPEN;

function readArenaRating(key: string, fallback: number) {
  const value = Number(window.localStorage.getItem(key));
  return Number.isFinite(value) ? Math.round(value) : fallback;
}

export function readTx10Clash(): Tx10Clash {
  if (typeof window === "undefined") return OPEN;
  try {
    const scored = window.localStorage.getItem(CLASH_SCORED_KEY) === "true";
    return {
      scored,
      lenaAr: readArenaRating(LENA_AR_KEY, scored ? SCORED.lenaAr : OPEN.lenaAr),
      calebAr: readArenaRating(CALEB_AR_KEY, scored ? SCORED.calebAr : OPEN.calebAr),
      lenaMatch: scored ? SCORED.lenaMatch : OPEN.lenaMatch,
    };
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
