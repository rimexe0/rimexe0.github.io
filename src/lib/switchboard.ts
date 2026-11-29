// Switchboard state: which visual effects are on. Everything defaults to on,
// except the logo scroll.
// The state is mirrored onto <html> (data-off, data-exp, data-card-blur) so CSS can
// react, saved in localStorage, and exposed as window.switchboard so test
// tools can flip switches.
import { useSyncExternalStore } from "react";

export type CardBlur = "real" | "fake" | "off";

export type Switches = {
  scroll: boolean;
  layer1: boolean;
  layer2: boolean;
  blend: boolean;
  noise: boolean;
  parallax: boolean;
  cards: boolean;
  cardBlur: CardBlur;
  rainbow: boolean;
  uiBlur: boolean;
  // Experiments: off by default; each changes one thing for measuring.
  expDot: boolean;
  expNoRotate: boolean;
  expScreenLayers: boolean;
  expOpaqueLayers: boolean;
  expPlainLayers: boolean;
  expNoClip: boolean;
  expNoIntro: boolean;
};

const EXPERIMENTS = [
  "expDot",
  "expNoRotate",
  "expScreenLayers",
  "expOpaqueLayers",
  "expPlainLayers",
  "expNoClip",
  "expNoIntro",
] as const;

export const DEFAULT_SWITCHES: Switches = {
  // Off: the logos only move in the intro (background.tsx) and with parallax.
  scroll: false,
  layer1: true,
  layer2: true,
  blend: true,
  noise: true,
  parallax: true,
  cards: true,
  cardBlur: "real",
  rainbow: true,
  uiBlur: true,
  expDot: false,
  expNoRotate: false,
  expScreenLayers: false,
  expOpaqueLayers: false,
  expPlainLayers: false,
  expNoClip: false,
  expNoIntro: false,
};

// Only switches that differ from the defaults are saved, so changing a
// default reaches everyone who didn't touch that switch.
const STORAGE_KEY = "switchboard-v2";
const CHANGE_EVENT = "switchboard-change";
let current = DEFAULT_SWITCHES;

export const getSwitches = () => current;

function apply() {
  const root = document.documentElement;
  const isExperiment = (key: string) =>
    (EXPERIMENTS as readonly string[]).includes(key);
  root.dataset.off = Object.entries(current)
    .filter(([key, value]) => value === false && !isExperiment(key))
    .map(([key]) => key)
    .join(" ");
  root.dataset.exp = EXPERIMENTS.filter((key) => current[key]).join(" ");
  root.dataset.cardBlur = current.cardBlur;
}

export function setSwitches(patch: Partial<Switches>) {
  current = { ...current, ...patch };
  try {
    const changed = Object.fromEntries(
      Object.entries(current).filter(
        ([key, value]) => value !== DEFAULT_SWITCHES[key as keyof Switches]
      )
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(changed));
  } catch {}
  apply();
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function resetSwitches() {
  setSwitches(DEFAULT_SWITCHES);
}

// Called once on the client: restores saved switches.
export function loadSwitches() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved) current = { ...DEFAULT_SWITCHES, ...saved };
  } catch {}
  apply();
  (window as unknown as { switchboard: unknown }).switchboard = {
    get: getSwitches,
    set: setSwitches,
    reset: resetSwitches,
  };
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function onSwitchesChange(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  return () => window.removeEventListener(CHANGE_EVENT, callback);
}

export function useSwitches() {
  return useSyncExternalStore(
    onSwitchesChange,
    getSwitches,
    () => DEFAULT_SWITCHES
  );
}
