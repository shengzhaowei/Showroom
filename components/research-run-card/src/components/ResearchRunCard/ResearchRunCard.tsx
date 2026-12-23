import { useState, useRef } from 'react'
import type { JSX } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Square, RotateCcw } from 'lucide-react'
import {
  useTimeline,
  getTaskView,
  getMetrics,
  formatSeconds,
  formatTokens,
  spinAngle,
  pulseAmount,
} from './useTimeline'
import { TASKS, TIMELINE, MOTION, COPY, ANSWER, METRICS } from './config'
import { StatusBadge } from './StatusBadge'
import { TaskBranch } from './TaskBranch'
import { Reveal } from './Reveal'
import { MetricBox } from './MetricBox'
import { useTreeGeometry } from './useTreeGeometry'

export function ResearchRunCard(): JSX.Element {
  const { elapsed, cycle, stopped, reducedMotion, run, stop, reset } = useTimeline()

  const originRef = useRef<HTMLSpanElement>(null)
  const anchorEls = useRef<(HTMLElement | null)[]>([])
  const [anchorCallbacks] = useState(() =>
    TASKS.map((_, index) => (node: HTMLElement | null) => {
      anchorEls.current[index] = node
    }),
  )

  const signature = TASKS.map((task) => (elapsed >= task.appearAt ? '1' : '0')).join('')
  const { containerRef, connectors } = useTreeGeometry({ originRef, anchorEls, signature })
  const metrics = getMetrics(elapsed)
  const canStop = !stopped && run.phase !== 'done'
  const fadeDuration = run.fading
    ? TIMELINE.duration - TIMELINE.fadeAt
    : MOTION.transitions.fadeIn.duration

  return (
    <motion.article
      key={cycle}
      className="w-[560px] max-w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-[0_8px_30px_rgba(17,24,39,0.06)]"
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: run.fading ? 0 : 1 }}
      transition={{ duration: fadeDuration, ease: MOTION.transitions.fadeIn.ease }}
    >
      <header className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-gray-900 text-white">
          <Search size={18} strokeWidth={2.25} />
        </div>
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold leading-5 text-gray-900">{COPY.title}</h2>
          <p className="mt-0.5 text-[13px] leading-4 text-gray-500">{COPY.subtitle}</p>
        </div>
        <StatusBadge className="ml-auto" status={run.status} pulse={pulseAmount(elapsed)} />
      </header>

      <section ref={containerRef} className="relative mt-5">
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          {connectors.map((connector) => (
            <motion.path
              key={connector.id}
              d={connector.d}
              fill="none"
              stroke={MOTION.connector.color}
              strokeWidth={MOTION.connector.width}
              strokeLinecap="round"
              initial={reducedMotion ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={MOTION.transitions.draw}
            />
          ))}
        </svg>
        <div className="relative">
          <div className="flex items-start gap-3">
            <span ref={originRef} className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gray-900" />
            <p className="text-[15px] font-medium leading-6 text-gray-900">{COPY.question}</p>
          </div>
          <AnimatePresence initial={false}>
            {run.showBreakdown && (
              <motion.div
                key="breakdown"
                className="overflow-hidden"
                initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ height: 0, opacity: 0 }}
                transition={MOTION.transitions.reveal}
              >
                <p className="pl-5 pt-2 text-[13px] leading-5 text-gray-500">{COPY.breakdown}</p>
              </motion.div>
            )}
          </AnimatePresence>
          <ul className="pl-9">
            {TASKS.map((task, index) => {
              const view = getTaskView(task, elapsed)
              return view.visible ? (
                <TaskBranch
                  key={task.id}
                  task={task}
                  view={view}
                  spin={spinAngle(elapsed)}
                  anchorRef={anchorCallbacks[index]}
                />
              ) : null
            })}
          </ul>
        </div>
      </section>

      {run.showAnswer && (
        <Reveal className="pt-5">
          <div className="border-t border-gray-200 pt-5">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              {ANSWER.label}
            </p>
            <ol>
              {ANSWER.conclusions.slice(0, run.conclusionsShown).map((conclusion, index) => (
                <li key={conclusion.name}>
                  <Reveal className={index === 0 ? 'pt-2.5' : 'pt-1'}>
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-gray-900 text-[11px] font-semibold leading-none text-white tabular-nums">
                        {index + 1}
                      </span>
                      <span className="text-sm leading-5 text-gray-900">
                        <span className="font-medium">{conclusion.name}</span>: {conclusion.text}
                      </span>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      )}

      <footer className="mt-5 flex items-center gap-3 border-t border-gray-200 pt-5">
        <div className="flex min-w-0 flex-1 gap-2">
          <MetricBox label={METRICS.time.label} value={formatSeconds(metrics.time)} />
          <MetricBox label={METRICS.sources.label} value={String(metrics.sources)} />
          <MetricBox label={METRICS.tokens.label} value={formatTokens(metrics.tokens)} />
        </div>
        <button
          type="button"
          onClick={canStop ? stop : reset}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-gray-900 px-4 text-sm font-medium text-white transition-colors duration-200 hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 active:bg-gray-950"
        >
          {canStop ? <Square size={10} fill="currentColor" strokeWidth={0} /> : <RotateCcw size={14} />}
          {canStop ? COPY.stop : COPY.reset}
        </button>
      </footer>
    </motion.article>
  )
}
