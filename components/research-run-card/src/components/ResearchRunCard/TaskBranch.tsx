import type { ReactElement } from 'react'
import { Check, FileText, ListChecks, LoaderCircle, Mountain, Scale, Search } from 'lucide-react'
import { Reveal } from './Reveal'
import type { StepIcon, TaskConfig, TaskView } from './types'
import { formatSeconds, usePrefersReducedMotion } from './useTimeline'

export interface TaskBranchProps {
  task: TaskConfig
  view: TaskView
  /** Spinner rotation in degrees, derived from the clock (freezes on Stop). */
  spin: number
  /** Attach to the 16×16 status-icon box: the tree connector ends just left of it. */
  anchorRef?: (node: HTMLElement | null) => void
}

function StepGlyph({ kind }: { kind: StepIcon }): ReactElement {
  const props = { size: 13, strokeWidth: 2, className: 'shrink-0', 'aria-hidden': true } as const

  switch (kind) {
    case 'search':
      return <Search {...props} />
    case 'read':
      return <FileText {...props} />
    case 'rank':
      return <ListChecks {...props} />
    case 'adjust':
      return <Mountain {...props} />
    case 'compare':
      return <Scale {...props} />
  }
}

export function TaskBranch({ task, view, spin, anchorRef }: TaskBranchProps): ReactElement {
  const reduce = usePrefersReducedMotion()
  const done = view.done

  return (
    <li>
      <Reveal className="pt-3.5">
        <div className="flex items-center gap-2.5">
          <span ref={anchorRef} className="flex h-4 w-4 shrink-0 items-center justify-center">
            {done ? (
              <Check size={16} strokeWidth={2.5} className="text-green-600" />
            ) : reduce ? (
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
            ) : (
              <LoaderCircle
                size={16}
                className="text-blue-500"
                style={{ transform: `rotate(${spin}deg)` }}
              />
            )}
          </span>
          <span
            className={`truncate text-sm font-medium transition-colors duration-300 ${
              done ? 'text-gray-500' : 'text-gray-900'
            }`}
          >
            {task.title}
          </span>
          <span
            className={`ml-auto shrink-0 text-xs tabular-nums transition-colors duration-300 ${
              done ? 'text-gray-400' : 'text-gray-500'
            }`}
          >
            {formatSeconds(view.timer)}
          </span>
        </div>

        <ul className="ml-[26px]">
          {task.steps.slice(0, view.stepsShown).map((step) => (
            <li key={step.label}>
              <Reveal className="pt-1.5">
                <div
                  className={`flex items-center gap-2 text-[13px] leading-5 transition-colors duration-300 ${
                    done ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  <StepGlyph kind={step.icon} />
                  <span className="truncate">{step.label}</span>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>

        {view.done && (
          <Reveal className="pt-1.5">
            <div className="ml-[26px] flex items-center gap-1.5 rounded-lg bg-gray-50 px-2.5 py-1.5 text-[13px] font-medium leading-5 text-gray-800">
              <Check size={13} strokeWidth={2.5} className="shrink-0 text-green-600" />
              {task.result}
            </div>
          </Reveal>
        )}
      </Reveal>
    </li>
  )
}
