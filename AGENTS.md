<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Protected behavior

Keep these working after every change, including package upgrades and hydration or lint fixes:

- The page background gets a new random pastel color on every fresh load (`generateColor()` in `src/components/helpers/helping.ts`, applied in `src/app/background.tsx`). Card colors stay deterministic for hydration safety.
- The two logo layers keep their rotation, opposite scroll directions, mouse parallax, the multiply blend on layer 1, and the eased stop (plus fade) on blog pages. On every fresh load they fade in while starting very fast and slowing down to a stop (the intro in `background.tsx`); the continuous scroll is off by default and switched on from the switchboard. The scroll is a CSS animation in `globals.css`; keep it off the main thread.
- Continuous animations (logo scroll, rainbow text) ease to a pause while the window isn't focused and stop entirely for `prefers-reduced-motion`. Parallax is off in both cases.
- Card entrance animations and backdrop blur.
- The switchboard ("?" bottom right, `src/components/switchboard.tsx`) starts with every switch on except the logo scroll.
