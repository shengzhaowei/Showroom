import type { ReactElement } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { MOTION } from './config'
import type { BadgeGlyph, BadgeState, BadgeTone } from './types'
import { usePrefersReducedMotion } from './useTimeline'

export interface StatusBadgeProps {
  status: BadgeState
  /** 0..1 breathing amount, only read when `status.glyph === 'pulse'`. */
  pulse: number
  className?: string
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  blue: 'border-gray-200 bg-gray-50 text-gray-700',
  green: 'border-green-600/20 bg-green-50 text-green-700',
  gray: 'border-gray-200 bg-gray-50 text-gray-500',
}

function Glyph({ glyph, pulse }: { glyph: BadgeGlyph; pulse: number }): ReactElement {
  switch (glyph) {
    case 'pulse':
      return (
        <span
          aria-hidden
          className="h-1.5 w-1.5 rounded-full bg-blue-500"
          style={{ opacity: 0.35 + 0.65 * pulse, transform: `scale(${0.85 + 0.15 * pulse})` }}
        />
      )
    case 'dot':
      return <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-blue-500" />
    case 'check':
      return <Check aria-hidden size={12} strokeWidth={3} className="text-green-600" />
    case 'square':
      return <span aria-hidden className="h-1.5 w-1.5 rounded-[2px] bg-gray-400" />
  }
}

export function StatusBadge({ status, pulse, className }: StatusBadgeProps): ReactElement {
  const reduce = usePrefersReducedMotion()
  const pillClasses = [
    'relative inline-flex h-7 min-w-[92px] items-center justify-center gap-1.5 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap tabular-nums transition-colors duration-300',
    TONE_CLASSES[status.tone],
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div role="status" aria-live="polite" className={pillClasses}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={status.label}
          className="inline-flex items-center gap-1.5"
          initial={reduce ? false : { opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={MOTION.transitions.swap}
        >
          <Glyph glyph={status.glyph} pulse={pulse} />
          {status.label}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}
