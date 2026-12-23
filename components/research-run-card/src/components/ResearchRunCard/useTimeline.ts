import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ANSWER, METRICS, MOTION, STATUS, STOPPED_STATUS, TASKS, TIMELINE } from './config'
import type { BadgeState, MetricValues, Phase, RunState, TaskConfig, TaskView } from './types'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function getMotionQuery(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null
  return window.matchMedia(REDUCED_MOTION_QUERY)
}

function subscribeReducedMotion(onChange: () => void): () => void {
  const query = getMotionQuery()
  if (!query) return () => {}
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function readReducedMotion(): boolean {
  return getMotionQuery()?.matches ?? false
}

function readReducedMotionOnServer(): boolean {
  return false
}

/** True when the user asks for reduced motion. Must be SSR-safe. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, readReducedMotion, readReducedMotionOnServer)
}

function resolveStatus(elapsed: number, working: number): BadgeState {
  let tick = STATUS[0]
  for (const entry of STATUS) {
    if (entry.from <= elapsed) tick = entry
  }
  return { label: tick.label.replace('{n}', String(working)), tone: tick.tone, glyph: tick.glyph }
}

/** Derive everything the card renders from the clock. `stopped` only overrides the badge. */
export function getRunState(elapsed: number, stopped = false): RunState {
  const phase: Phase =
    elapsed >= TIMELINE.doneAt
      ? 'done'
      : elapsed >= TIMELINE.writingAt
        ? 'writing'
        : elapsed >= TIMELINE.tasksAt
          ? 'working'
          : 'planning'

  let working = 0
  for (const task of TASKS) {
    if (elapsed >= TIMELINE.tasksAt && elapsed < task.doneAt) working += 1
  }

  let conclusionsShown = 0
  for (const conclusion of ANSWER.conclusions) {
    if (conclusion.at <= elapsed) conclusionsShown += 1
  }

  return {
    elapsed,
    phase,
    working,
    status: stopped ? STOPPED_STATUS : resolveStatus(elapsed, working),
    showBreakdown: elapsed < TIMELINE.tasksAt,
    showAnswer: elapsed >= TIMELINE.writingAt,
    conclusionsShown,
    fading: elapsed >= TIMELINE.fadeAt && !stopped,
  }
}

export function getTaskView(task: TaskConfig, elapsed: number): TaskView {
  const visible = elapsed >= task.appearAt
  const done = elapsed >= task.doneAt

  let stepsShown = 0
  for (const step of task.steps) {
    if (step.at <= elapsed) stepsShown += 1
  }

  const timer = visible ? Math.max(0, Math.min(elapsed, task.doneAt) - TIMELINE.tasksAt) : 0
  return { visible, done, stepsShown, timer }
}

function easeInOutQuad(progress: number): number {
  return progress < 0.5 ? 2 * progress * progress : 1 - 2 * (1 - progress) * (1 - progress)
}

export function getMetrics(elapsed: number): MetricValues {
  const span = METRICS.ramp.to - METRICS.ramp.from
  const raw = span <= 0 ? 1 : (elapsed - METRICS.ramp.from) / span
  const progress = Math.min(1, Math.max(0, raw))
  const eased = easeInOutQuad(progress)

  return {
    time: Math.min(elapsed, TIMELINE.doneAt),
    sources: Math.round(METRICS.sources.to * eased),
    tokens: METRICS.tokens.to * eased,
  }
}

/** "4.0s" */
export function formatSeconds(seconds: number): string {
  return `${seconds.toFixed(1)}s`
}

/** "24.6k" */
export function formatTokens(tokens: number): string {
  return `${tokens.toFixed(1)}k`
}

/** Spinner rotation in degrees, derived from elapsed. */
export function spinAngle(elapsed: number): number {
  return ((elapsed % MOTION.spinPeriod) / MOTION.spinPeriod) * 360
}

/** 0 → 1 → 0 breathing amount for the planning dot, smooth. */
export function pulseAmount(elapsed: number): number {
  return 0.5 - 0.5 * Math.cos((2 * Math.PI * elapsed) / MOTION.pulsePeriod)
}

export interface Timeline {
  /** Seconds into the current loop, in [0, TIMELINE.duration). Drives everything. */
  elapsed: number
  /** Increments every time the run restarts (loop wrap, reset, motion-preference flip). Use as a React key to remount animated children. */
  cycle: number
  /** True after stop() until reset(). */
  stopped: boolean
  reducedMotion: boolean
  /** Derived from elapsed + stopped on every render. */
  run: RunState
  stop: () => void
  reset: () => void
}

export function useTimeline(): Timeline {
  const reducedMotion = usePrefersReducedMotion()
  const initialElapsed = reducedMotion ? TIMELINE.stillAt : 0

  const [elapsed, setElapsed] = useState(initialElapsed)
  const [cycle, setCycle] = useState(0)
  const [stopped, setStopped] = useState(false)

  const elapsedRef = useRef(initialElapsed)
  const baseRef = useRef(initialElapsed)
  const atRef = useRef(0)
  const frameRef = useRef(0)
  const generationRef = useRef(0)

  const cancelFrame = useCallback(() => {
    generationRef.current += 1
    if (frameRef.current !== 0) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = 0
    }
  }, [])

  const startClock = useCallback(() => {
    cancelFrame()
    const generation = generationRef.current
    baseRef.current = elapsedRef.current
    atRef.current = performance.now()

    const tick = () => {
      if (generationRef.current !== generation) return
      const now = performance.now()
      const next = baseRef.current + (now - atRef.current) / 1000

      if (next >= TIMELINE.duration) {
        const wrapped = next % TIMELINE.duration
        baseRef.current = wrapped
        atRef.current = now
        elapsedRef.current = wrapped
        setElapsed(wrapped)
        setCycle((value) => value + 1)
        setStopped(false)
      } else {
        elapsedRef.current = next
        setElapsed(next)
      }

      if (generationRef.current === generation) {
        frameRef.current = requestAnimationFrame(tick)
      }
    }

    frameRef.current = requestAnimationFrame(tick)
  }, [cancelFrame])

  const stop = useCallback(() => {
    cancelFrame()
    setStopped(true)
  }, [cancelFrame])

  const reset = useCallback(() => {
    cancelFrame()
    const start = reducedMotion ? TIMELINE.stillAt : 0
    elapsedRef.current = start
    setElapsed(start)
    setCycle((value) => value + 1)
    setStopped(false)
    if (!reducedMotion) startClock()
  }, [cancelFrame, startClock, reducedMotion])

  // Adjust timeline state during render when the motion preference flips
  // (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes).
  const [previousReducedMotion, setPreviousReducedMotion] = useState(reducedMotion)
  if (reducedMotion !== previousReducedMotion) {
    setPreviousReducedMotion(reducedMotion)
    setElapsed(reducedMotion ? TIMELINE.stillAt : 0)
    setCycle((value) => value + 1)
    setStopped(false)
  }

  useLayoutEffect(() => {
    elapsedRef.current = elapsed
  })

  useEffect(() => {
    if (reducedMotion) return
    startClock()
    return cancelFrame
  }, [reducedMotion, startClock, cancelFrame])

  return {
    elapsed,
    cycle,
    stopped,
    reducedMotion,
    run: getRunState(elapsed, stopped),
    stop,
    reset,
  }
}
