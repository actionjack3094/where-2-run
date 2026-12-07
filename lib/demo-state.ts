"use client";

import {
  CALEB_AR_BASE,
  CALEB_AR_KEY,
  CLASH_SCORED_KEY,
  LENA_AR_BASE,
  LENA_AR_KEY,
} from "@/lib/tx10-clash";
import { LENA_ESCROW_KEY } from "@/lib/lena-escrow";

export const TX10_AGENDA_KEY = "where2run:tx10-agenda";
export const TX10_QA_KEY = "where2run:tx10-qa";
export const DEMO_CALIBRATION_KEY = "where2run:demo-calibrated";
export const DEMO_CALIBRATION_ANSWERS_KEY = "where2run:demo-calibration-answers";
export const MATCHED_LOOP_KEY = "where2run:matched-loop";
export const CALIBRATION_BANNER_KEY = "w2r-calibration-banner";
export const RANK_CALIBRATION_BANNER_KEY = "w2r-rank-calibration-banner";

const DEMO_LOCAL_KEYS = [
  CLASH_SCORED_KEY,
  LENA_AR_KEY,
  CALEB_AR_KEY,
  LENA_ESCROW_KEY,
  TX10_AGENDA_KEY,
  TX10_QA_KEY,
  DEMO_CALIBRATION_KEY,
  DEMO_CALIBRATION_ANSWERS_KEY,
  MATCHED_LOOP_KEY,
  CALIBRATION_BANNER_KEY,
  RANK_CALIBRATION_BANNER_KEY,
] as const;

const DEMO_SESSION_KEYS = [CALIBRATION_BANNER_KEY, RANK_CALIBRATION_BANNER_KEY] as const;

export function readLocalJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocalJson(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function resetDemoState() {
  if (typeof window === "undefined") return;

  for (const key of DEMO_LOCAL_KEYS) window.localStorage.removeItem(key);
  for (const key of DEMO_SESSION_KEYS) window.sessionStorage.removeItem(key);

  window.localStorage.setItem(LENA_AR_KEY, String(LENA_AR_BASE));
  window.localStorage.setItem(CALEB_AR_KEY, String(CALEB_AR_BASE));

  window.dispatchEvent(new Event("tx10-clash"));
  window.dispatchEvent(new Event("lena-escrow"));
  window.dispatchEvent(new Event("where2run-demo-reset"));
}
