"use client";

// "Fake" backdrop blur for cards, switched on from the switchboard (card
// blur: fake) to compare against the real one. Instead of the browser blurring what's behind each card every frame, each
// card holds its own copy of the background built from pre-blurred logo
// tiles, kept lined up with the real background, with the card color on top.

import { useEffect, useRef } from "react";
import { useSwitches } from "@/lib/switchboard";

// Line the copies' scroll animations up with the real background's.
export function syncFakeBackdrops() {
  const real = (side: string) =>
    document
      .querySelector(`.bg-logos:not(.fake-logos) .bg-mover-${side}`)
      ?.getAnimations()[0];
  for (const side of ["left", "right"]) {
    const source = real(side);
    if (!source) continue;
    for (const mover of document.querySelectorAll(
      `.fake-logos .bg-mover-${side}`
    )) {
      for (const copy of mover.getAnimations()) {
        copy.playbackRate = source.playbackRate;
        copy.currentTime = source.currentTime;
        if (source.playState === "paused") copy.pause();
        else if (copy.playState === "paused") copy.play();
      }
    }
  }
  for (const n of ["1", "2"]) {
    const transform = document.querySelector<HTMLElement>(
      `.bg-logos:not(.fake-logos) [data-bg-layer="${n}"]`
    )?.style.transform;
    if (transform === undefined) continue;
    for (const layer of document.querySelectorAll<HTMLElement>(
      `.fake-logos [data-bg-layer="${n}"]`
    )) {
      layer.style.transform = transform;
    }
  }
}

export function FakeBackdrop() {
  const on = useSwitches().cardBlur === "fake";
  const view = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    const shell = view.current?.closest<HTMLElement>(".card-shell");
    if (!shell) return;

    // Keep the copy at the viewport's origin, wherever the card is.
    const align = () => {
      const rect = shell.getBoundingClientRect();
      view.current?.style.setProperty(
        "translate",
        `${-rect.left}px ${-rect.top}px`
      );
      root.style.setProperty("--fake-vw", `${root.clientWidth}px`);
      root.style.setProperty("--fake-vh", `${window.innerHeight}px`);
      root.style.setProperty("--fake-scroll-y", `${window.scrollY}px`);
    };

    // Cards move during the entrance; follow them closely for a while,
    // then only on scroll and resize.
    let frame = 0;
    const until = performance.now() + 3000;
    const follow = () => {
      align();
      if (performance.now() < until) frame = requestAnimationFrame(follow);
    };
    follow();
    requestAnimationFrame(syncFakeBackdrops);
    const onChange = () => requestAnimationFrame(align);
    window.addEventListener("scroll", onChange, { passive: true });
    window.addEventListener("resize", onChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onChange);
      window.removeEventListener("resize", onChange);
    };
  }, [on]);

  if (!on) return null;
  return (
    <div className="fake-backdrop" aria-hidden="true">
      <div ref={view} className="fake-view">
        <div className="fake-page-bg" />
        <div className="fake-noise" />
        <div className="bg-logos fake-logos">
          <div
            className="bg-rotator absolute inset-0"
            style={{ transform: "translate(-17.5%, -15.5556%) rotate(-12deg)" }}
          >
            {/* No multiply here: the real layer 1 sits in its own isolated
                group with nothing under it, so its multiply has no visible
                effect, and leaving it out saves an extra drawing pass. */}
            <div
              data-bg-layer="1"
              className="bg-layer absolute w-[140%] h-[140%]"
            >
              <div className="bg-mover bg-mover-left">
                <div className="bg-track fake-track" />
              </div>
            </div>
            <div
              data-bg-layer="2"
              className="bg-layer absolute w-[130%] h-[140%]"
            >
              <div className="bg-mover bg-mover-right">
                <div className="bg-track fake-track" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="fake-tint" />
    </div>
  );
}
