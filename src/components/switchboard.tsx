"use client";

import { useEffect, useRef, useState } from "react";
import { generateColor } from "@/components/helpers/helping";
import {
  type CardBlur,
  type Switches,
  loadSwitches,
  resetSwitches,
  setSwitches,
  useSwitches,
} from "@/lib/switchboard";

type Toggle = { key: Exclude<keyof Switches, "cardBlur">; label: string };

const groups: { title: string; toggles: Toggle[] }[] = [
  {
    title: "Background",
    toggles: [
      { key: "scroll", label: "Logo scroll" },
      { key: "layer1", label: "Logo layer 1" },
      { key: "layer2", label: "Logo layer 2" },
      { key: "blend", label: "Blend mode" },
      { key: "noise", label: "Noise" },
      { key: "parallax", label: "Parallax" },
    ],
  },
  {
    title: "Cards",
    toggles: [{ key: "cards", label: "Cards" }],
  },
  {
    title: "Extras",
    toggles: [
      { key: "rainbow", label: "Rainbow text" },
      { key: "uiBlur", label: "Dock & nav blur" },
    ],
  },
  {
    title: "Experiments",
    toggles: [
      { key: "expDot", label: "Moving dot" },
      { key: "expNoRotate", label: "No rotation" },
      { key: "expScreenLayers", label: "Screen-size layers" },
      { key: "expOpaqueLayers", label: "Opaque layers" },
      { key: "expPlainLayers", label: "Plain layers" },
      { key: "expNoClip", label: "No clipping" },
      { key: "expNoIntro", label: "No intro" },
    ],
  },
];

const blurModes: CardBlur[] = ["real", "fake", "off"];

// "?" in the bottom-right corner. Opens a panel of switches for the site's
// effects; state lives in src/lib/switchboard.ts.
export default function Switchboard() {
  const switches = useSwitches();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(loadSwitches, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    // Capture, so Escape closes the panel before a blog post's
    // "Escape goes back" handler sees it.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  const surface = {
    background: generateColor("switchboard"),
    boxShadow: "6px 6px 0px 0px rgba(0,0,0,0.75)",
  };

  return (
    <div ref={root} data-switchboard className="fixed bottom-4 right-4 z-30">
      <div className="exp-dot" aria-hidden="true" />
      {open && (
        <div
          id="switchboard-panel"
          role="group"
          aria-label="Switchboard"
          className="switchboard-ui absolute bottom-full right-0 mb-3 w-52 border-2 border-dashed border-ink p-2 text-sm text-ink backdrop-blur"
          style={surface}
        >
          {groups.map((group) => (
            <fieldset key={group.title} className="mb-2">
              <legend className="font-semibold">{group.title}</legend>
              {group.toggles.map((toggle) => (
                <label
                  key={toggle.key}
                  className="flex cursor-pointer items-center justify-between py-0.5"
                >
                  {toggle.label}
                  <input
                    type="checkbox"
                    className="size-4 cursor-pointer accent-black"
                    checked={switches[toggle.key]}
                    onChange={(event) =>
                      setSwitches({ [toggle.key]: event.target.checked })
                    }
                  />
                </label>
              ))}
              {group.title === "Cards" && (
                <div className="flex items-center justify-between py-0.5">
                  Blur
                  <div className="flex" role="radiogroup" aria-label="Card blur">
                    {blurModes.map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        role="radio"
                        aria-checked={switches.cardBlur === mode}
                        onClick={() => setSwitches({ cardBlur: mode })}
                        className={`px-1.5 text-xs ${
                          switches.cardBlur === mode
                            ? "bg-black text-white"
                            : "hover:bg-ink/10"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </fieldset>
          ))}
          <button
            type="button"
            onClick={resetSwitches}
            className="bg-black px-1.5 py-0.5 text-xs text-white"
          >
            reset
          </button>
        </div>
      )}
      <button
        type="button"
        aria-label="Switchboard"
        aria-expanded={open}
        aria-controls="switchboard-panel"
        onClick={() => setOpen((value) => !value)}
        className={`switchboard-ui flex size-10 items-center justify-center border-2 border-dashed border-ink text-xl font-semibold backdrop-blur transition-colors duration-200 ease-[var(--ease-out)] hover:bg-black! hover:text-white ${
          open ? "bg-black! text-white" : "text-ink"
        }`}
        style={surface}
      >
        ?
      </button>
    </div>
  );
}
