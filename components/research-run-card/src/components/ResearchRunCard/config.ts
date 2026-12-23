import type { BadgeGlyph, BadgeState, BadgeTone, ConclusionConfig, TaskConfig } from './types'

/** All timings are elapsed seconds within one loop. Pacing lives here, not in components. */
export const TIMELINE = {
  /** Total loop length; the run restarts here. */
  duration: 12,
  /** Connectors draw, tasks appear (staggered), task timers and metric ramps start. */
  tasksAt: 1.4,
  /** Delay between consecutive tasks appearing. */
  taskStagger: 0.12,
  /** Answer section expands, status becomes "Writing". */
  writingAt: 8.2,
  /** Status becomes "Done"; Time / Sources / Tokens freeze. */
  doneAt: 10.2,
  /** Whole card starts fading out; the loop restarts at `duration`. */
  fadeAt: 11.6,
  /** Frame shown when the user prefers reduced motion (any value in [doneAt, fadeAt) is the finished run). */
  stillAt: 10.2,
} as const

export const TASKS: TaskConfig[] = [
  {
    id: 'torque',
    title: 'Compare motor torque on climbs',
    appearAt: TIMELINE.tasksAt,
    doneAt: 5.4,
    steps: [
      { label: 'Searching spec sheets', icon: 'search', at: 1.8 },
      { label: 'Reading 6 product pages', icon: 'read', at: 3.0 },
      { label: 'Ranking by torque', icon: 'rank', at: 4.2 },
    ],
    result: '3 bikes over 80 Nm',
  },
  {
    id: 'range',
    title: 'Check real-world battery range',
    appearAt: 1.52,
    doneAt: 7.8,
    steps: [
      { label: 'Searching rider reviews', icon: 'search', at: 2.8 },
      { label: 'Reading range tests', icon: 'read', at: 4.6 },
      { label: 'Adjusting for hills', icon: 'adjust', at: 6.4 },
    ],
    result: 'All 3 cover 30 km on one charge',
  },
  {
    id: 'price',
    title: 'Find prices and warranty terms',
    appearAt: 1.64,
    doneAt: 6.6,
    steps: [
      { label: 'Checking retailer prices', icon: 'search', at: 2.3 },
      { label: 'Reading warranty pages', icon: 'read', at: 3.8 },
      { label: 'Comparing totals', icon: 'compare', at: 5.3 },
    ],
    result: 'Best price $1,849',
  },
]

/** Elapsed time at which the last task completes. */
export const ALL_DONE_AT = Math.max(...TASKS.map((task) => task.doneAt))

export const ANSWER: { label: string; conclusions: ConclusionConfig[] } = {
  label: 'Answer',
  conclusions: [
    { at: 8.6, name: 'Bike A', text: 'best overall for steep climbs' },
    { at: 9.1, name: 'Bike B', text: 'longest real-world range' },
    { at: 9.6, name: 'Bike C', text: 'lowest price at $1,849' },
  ],
}

export const METRICS = {
  time: { label: 'Time' },
  sources: { label: 'Sources', to: 18 },
  tokens: { label: 'Tokens', to: 24.6, unit: 'k' },
  /** Sources and Tokens count from 0 to their target over this elapsed range (eased). */
  ramp: { from: TIMELINE.tasksAt, to: TIMELINE.doneAt },
} as const

export const COPY = {
  title: 'Research run',
  subtitle: `${TASKS.length} agents in parallel`,
  question: 'Which e-bike under $2,000 suits a 15 km hilly commute?',
  breakdown: 'Breaking down the question…',
  stop: 'Stop',
  reset: 'Reset',
} as const

/** Status badge per phase: the last entry whose `from` is <= elapsed wins. `{n}` = tasks in progress. */
export const STATUS: ReadonlyArray<{ from: number; label: string; tone: BadgeTone; glyph: BadgeGlyph }> = [
  { from: 0, label: 'Planning', tone: 'blue', glyph: 'pulse' },
  { from: TIMELINE.tasksAt, label: '{n} working', tone: 'blue', glyph: 'dot' },
  { from: ALL_DONE_AT, label: 'Merging', tone: 'blue', glyph: 'dot' },
  { from: TIMELINE.writingAt, label: 'Writing', tone: 'blue', glyph: 'dot' },
  { from: TIMELINE.doneAt, label: 'Done', tone: 'green', glyph: 'check' },
]

export const STOPPED_STATUS: BadgeState = { label: 'Stopped', tone: 'gray', glyph: 'square' }

/** Clock-driven motion constants. All durations are seconds, all curves easeOut. */
export const MOTION = {
  /** Seconds per spinner revolution (rotation is derived from elapsed, so it freezes on Stop). */
  spinPeriod: 0.9,
  /** Seconds per breath of the planning dot. */
  pulsePeriod: 1.6,
  connector: { color: '#93C5FD', width: 1.5, gap: 6 },
  transitions: {
    /** Rows fading in and rising, boxes expanding from height 0. */
    reveal: { duration: 0.3, ease: 'easeOut' },
    /** Connectors drawing in. */
    draw: { duration: 0.36, ease: 'easeOut' },
    /** Badge label crossfade. */
    swap: { duration: 0.25, ease: 'easeOut' },
    /** Card fading back in when a new loop starts. */
    fadeIn: { duration: 0.3, ease: 'easeOut' },
  },
} as const
