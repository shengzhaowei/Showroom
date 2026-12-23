# Research Run Card

A mock observability card showing three AI agents researching in parallel, built with React, TypeScript, Tailwind CSS, and framer-motion. It is self-contained: there is no backend and no real data. A 12-second timeline loops, and every piece of UI state is derived from a single animation-frame clock.

## Run

```bash
npm install
npm run dev
npm run build
```

## Layout

Everything lives in `src/components/ResearchRunCard/`:

- `ResearchRunCard.tsx` — the card shell; remounts on each loop via a `cycle` key
- `useTimeline.ts` — the clock, selectors, and stop/reset controls
- `useTreeGeometry.ts` — measures the root dot and task icons and builds the SVG connectors
- `config.ts` — all timings, copy, and motion constants
- `types.ts` — shared TypeScript types
- `TaskBranch.tsx` — one task row with its steps, timer, and result
- `Reveal.tsx` — height/opacity reveal wrapper
- `StatusBadge.tsx` — phase badge
- `MetricBox.tsx` — a single footer metric
- `index.ts` — public exports

## Changing the pacing

Edit `config.ts`: `TIMELINE` for the overall schedule, `TASKS[*].steps[*].at` for step reveals, `doneAt` for completion times, `ANSWER.conclusions[*].at` for answer rows, and `MOTION.transitions` for animation durations.
