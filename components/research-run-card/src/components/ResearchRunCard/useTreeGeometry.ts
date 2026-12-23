import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { MutableRefObject, RefObject } from 'react'
import { MOTION } from './config'

export interface Connector {
  id: string
  d: string
}

export interface TreeGeometryOptions {
  /** Root dot: every curve starts at its bottom-center. */
  originRef: RefObject<HTMLElement | null>
  /** One slot per task in display order; a slot is null until that task row is mounted. */
  anchorEls: MutableRefObject<(HTMLElement | null)[]>
  /** Changes whenever the set of mounted tasks changes, e.g. `"101"`. Triggers a measurement from a layout effect. */
  signature: string
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function sameConnectors(a: Connector[], b: Connector[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i += 1) {
    if (a[i].id !== b[i].id || a[i].d !== b[i].d) return false
  }
  return true
}

export function useTreeGeometry(options: Omit<TreeGeometryOptions, 'containerRef'>): {
  /** Attach to the positioned container element. */
  containerRef: (node: HTMLElement | null) => void
  connectors: Connector[]
} {
  const { originRef, anchorEls, signature } = options
  const [container, containerRef] = useState<HTMLElement | null>(null)
  const [connectors, setConnectors] = useState<Connector[]>([])
  const trailingRef = useRef<number | undefined>(undefined)

  const measure = useCallback(() => {
    const origin = originRef.current
    if (!container || !origin) return

    const box = container.getBoundingClientRect()
    const dot = origin.getBoundingClientRect()
    const sx = round2(dot.left + dot.width / 2 - box.left)
    const sy = round2(dot.bottom - box.top)

    const next: Connector[] = []
    anchorEls.current.forEach((anchor, index) => {
      if (!anchor) return
      const rect = anchor.getBoundingClientRect()
      const ex = round2(rect.left - MOTION.connector.gap - box.left)
      const ey = round2(rect.top + rect.height / 2 - box.top)
      const bend = round2(clamp((ey - sy) / 2, 8, 18))
      const d = `M ${sx} ${sy} C ${sx} ${round2(sy + bend)}, ${ex} ${round2(ey - bend)}, ${ex} ${ey}`
      next.push({ id: String(index), d })
    })

    setConnectors((prev) => (sameConnectors(prev, next) ? prev : next))
  }, [container, originRef, anchorEls])

  useLayoutEffect(() => {
    measure()
  }, [signature, container, measure])

  useLayoutEffect(() => {
    if (!container) return

    const observer = new ResizeObserver(() => {
      measure()
      window.clearTimeout(trailingRef.current)
      trailingRef.current = window.setTimeout(() => {
        measure()
      }, 450)
    })
    observer.observe(container)

    return () => {
      observer.disconnect()
      window.clearTimeout(trailingRef.current)
    }
  }, [container, measure])

  return { containerRef, connectors }
}
