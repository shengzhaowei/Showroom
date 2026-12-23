import type { ReactElement, ReactNode } from 'react'
import { motion } from 'framer-motion'
import { MOTION } from './config'
import { usePrefersReducedMotion } from './useTimeline'

export interface RevealProps {
  /** Classes for the inner content box. Put vertical spacing here (e.g. `pt-1.5`), not on the parent. */
  className?: string
  children: ReactNode
}

export function Reveal({ className, children }: RevealProps): ReactElement {
  const reduce = usePrefersReducedMotion()

  return (
    <motion.div
      className="overflow-hidden"
      initial={reduce ? false : { height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      transition={MOTION.transitions.reveal}
    >
      <motion.div
        className={className}
        initial={reduce ? false : { y: 6 }}
        animate={{ y: 0 }}
        transition={MOTION.transitions.reveal}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}
