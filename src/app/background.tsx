"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { generateColor } from "@/components/helpers/helping";
import { getSwitches, onSwitchesChange } from "@/lib/switchboard";

// Logo sizes and the 4s-per-logo scroll live in globals.css (.bg-*). Each
// layer is one tiled background, and the scroll is a CSS animation, so the
// browser runs it off the main thread. JS only sets the scroll speed (the
// intro, blog pages, focus, the switchboard) and moves the layers with the
// mouse.
const STOP_EASING_MS = 500;
const START_EASING_MS = 600;
// On a fresh load the logos start this many times faster than the normal
// drift and slow down to their resting speed (stopped, unless the
// switchboard turns the scroll on).
const INTRO_SPEED = 80;
const INTRO_MS = 1400;

export default function Background() {
  // Fade and stop the logos on blog pages so the text is easier to read.
  const calm = usePathname().startsWith("/blog");
  const calmRef = useRef(calm);
  const scrollRate = useRef(1);

  preload("/bg-logo.webp", { as: "image", fetchPriority: "high" });

  useEffect(() => {
    const previousColor = document.body.style.backgroundColor;
    const color = generateColor();
    document.body.style.backgroundColor = color;
    // Read by the fake-blur prototype (fake-blur.tsx).
    document.documentElement.style.setProperty("--page-bg", color);

    return () => {
      document.body.style.backgroundColor = previousColor;
    };
  }, []);

  // Resting speed: 0 on blog pages, while the window isn't focused and when
  // the switchboard's scroll is off (the default); 1 otherwise. Changes ease
  // in and out. At 0 the animations are paused so nothing runs. For reduced
  // motion, CSS removes the animations and the intro is skipped.
  const updateScroll = useRef<() => void>(undefined);
  useEffect(() => {
    let frame: number | undefined;
    let last: number | undefined;
    let target = 1;
    let introStart: number | undefined;
    let introPending = !window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    if (introPending) {
      scrollRate.current = INTRO_SPEED;
    } else {
      document.documentElement.classList.add("bg-intro");
    }
    // Includes the copies inside cards when the fake-blur prototype is on.
    const animations = () =>
      [...document.querySelectorAll(".bg-mover")].flatMap((mover) =>
        mover.getAnimations()
      );

    const step = (now: number) => {
      const delta = last === undefined ? 0 : now - last;
      last = now;
      if (introPending) {
        introPending = false;
        // The switchboard has loaded saved switches by the first frame.
        introStart = getSwitches().expNoIntro ? undefined : now;
        if (introStart === undefined) {
          // Experiment: no intro at all, logos just appear.
          scrollRate.current = target;
          document.documentElement.classList.add("bg-no-intro");
        }
        // Fades the logos in (see .bg-intro in globals.css).
        document.documentElement.classList.add("bg-intro");
      }
      if (introStart !== undefined) {
        // Fast to resting speed; the speed falls off like an ease-out curve.
        const progress = Math.min(1, (now - introStart) / INTRO_MS);
        scrollRate.current =
          target + (INTRO_SPEED - target) * (1 - progress) ** 3;
        if (progress === 1) {
          introStart = undefined;
        }
      } else {
        const easingDuration = target === 0 ? STOP_EASING_MS : START_EASING_MS;
        const easingFactor = 1 - Math.exp((-5 * delta) / easingDuration);
        const next =
          scrollRate.current + (target - scrollRate.current) * easingFactor;
        scrollRate.current = Math.abs(target - next) < 0.005 ? target : next;
      }

      for (const animation of animations()) {
        animation.playbackRate = scrollRate.current;
        if (scrollRate.current === 0) {
          animation.pause();
        } else if (animation.playState === "paused") {
          animation.play();
        }
      }

      const settled =
        scrollRate.current === target &&
        introStart === undefined &&
        !introPending;
      frame = settled ? undefined : requestAnimationFrame(step);
    };

    const update = () => {
      const focused = document.hasFocus();
      document.documentElement.classList.toggle("window-blurred", !focused);
      target = calmRef.current || !focused || !getSwitches().scroll ? 0 : 1;
      if (
        frame === undefined &&
        (scrollRate.current !== target || introPending)
      ) {
        last = undefined;
        frame = requestAnimationFrame(step);
      }
    };
    updateScroll.current = update;
    update();
    window.addEventListener("focus", update);
    window.addEventListener("blur", update);
    const stopWatchingSwitches = onSwitchesChange(update);
    return () => {
      stopWatchingSwitches();
      window.removeEventListener("focus", update);
      window.removeEventListener("blur", update);
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  useEffect(() => {
    calmRef.current = calm;
    document.documentElement.toggleAttribute("data-calm", calm);
    updateScroll.current?.();
  }, [calm]);

  // Mouse parallax: the layers move in opposite directions.
  useEffect(() => {
    let frame: number | undefined;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = undefined;
      for (const layer of document.querySelectorAll<HTMLElement>(
        '[data-bg-layer="1"]'
      )) {
        layer.style.transform = `translate(${x}px, ${y}px)`;
      }
      for (const layer of document.querySelectorAll<HTMLElement>(
        '[data-bg-layer="2"]'
      )) {
        layer.style.transform = `translate(${-x}px, ${-y + 100}px)`;
      }
    };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = (event: MouseEvent) => {
      if (
        calmRef.current ||
        reducedMotion.matches ||
        !document.hasFocus() ||
        !getSwitches().parallax
      ) {
        return;
      }
      x = (event.clientX - window.innerWidth / 2) / 50;
      y = (event.clientY - window.innerHeight / 2) / 50;
      frame ??= requestAnimationFrame(apply);
    };

    window.addEventListener("mousemove", update);
    return () => {
      window.removeEventListener("mousemove", update);
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  return (
    <div aria-hidden="true">
      <div className="opacity-[0.50] absolute" id="noise"></div>
      <div
        className={`bg-logos fixed inset-0 overflow-hidden pointer-events-none transition-opacity duration-700 ease-[var(--ease-out)] ${
          calm ? "opacity-15" : ""
        }`}
      >
        <div
          className="bg-rotator absolute inset-0"
          style={{ transform: "translate(-17.5%, -15.5556%) rotate(-12deg)" }}
        >
          <div
            data-bg-layer="1"
            className="bg-layer absolute mix-blend-multiply w-[140%] h-[140%]"
            style={{ transform: "translate(0px, 0px)" }}
          >
            <div className="bg-mover bg-mover-left">
              <div className="bg-track" />
            </div>
          </div>
          <div
            data-bg-layer="2"
            className="bg-layer absolute w-[130%] h-[140%]"
            style={{ transform: "translate(0px, 100px)" }}
          >
            <div className="bg-mover bg-mover-right">
              <div className="bg-track" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
