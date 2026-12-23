import type { ReactElement } from 'react'

export interface MetricBoxProps {
  label: string
  value: string
}

export function MetricBox({ label, value }: MetricBoxProps): ReactElement {
  return (
    <div className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2">
      <div className="text-xs leading-4 text-gray-500">{label}</div>
      <div className="mt-0.5 text-[15px] font-semibold leading-5 text-gray-900 tabular-nums">{value}</div>
    </div>
  )
}
