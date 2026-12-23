/** Coarse phase of the run, derived from elapsed time. */
export type Phase = 'planning' | 'working' | 'writing' | 'done'

export type BadgeTone = 'blue' | 'green' | 'gray'

/** What StatusBadge draws left of its label. */
export type BadgeGlyph = 'pulse' | 'dot' | 'check' | 'square'

export interface BadgeState {
  label: string
  tone: BadgeTone
  glyph: BadgeGlyph
}

export type StepIcon = 'search' | 'read' | 'rank' | 'adjust' | 'compare'

export interface StepConfig {
  label: string
  icon: StepIcon
  /** Elapsed time (s) at which the step fades in. */
  at: number
}

export interface TaskConfig {
  id: string
  title: string
  /** Elapsed time (s) at which the task row mounts and its connector draws. */
  appearAt: number
  /** Elapsed time (s) at which the task completes; its timer freezes here. */
  doneAt: number
  steps: StepConfig[]
  /** Summary line shown once the task is done. */
  result: string
}

export interface ConclusionConfig {
  /** Elapsed time (s) at which the conclusion appears. */
  at: number
  /** Placeholder model name, e.g. "Bike A". */
  name: string
  text: string
}

/** Everything the card renders, derived purely from elapsed time. */
export interface RunState {
  elapsed: number
  phase: Phase
  /** Tasks still running once the working phase has started, regardless of their staggered appearance. */
  working: number
  /** Badge content, including the "Stopped" override. */
  status: BadgeState
  /** "Breaking down the question…" is visible. */
  showBreakdown: boolean
  /** Answer section is expanded. */
  showAnswer: boolean
  /** Conclusions that have appeared so far. */
  conclusionsShown: number
  /** Whole card fades out before the loop restarts. Never true while stopped. */
  fading: boolean
}

export interface TaskView {
  visible: boolean
  done: boolean
  /** How many of the task's steps have faded in. */
  stepsShown: number
  /** Seconds on the task's own timer: starts at TIMELINE.tasksAt, freezes at doneAt. */
  timer: number
}

export interface MetricValues {
  /** Seconds. */
  time: number
  sources: number
  /** Thousands of tokens (24.6 renders as "24.6k"). */
  tokens: number
}
