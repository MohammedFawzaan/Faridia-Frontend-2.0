import type { LucideIcon } from 'lucide-react'

interface StatTileProps {
  label: string
  value: number | null
  icon: LucideIcon
  tone: string
}

export function StatTile({ label, value, icon: Icon, tone }: StatTileProps) {
  return (
    <div className="flex items-center gap-3 sm:rounded-box sm:border sm:border-base-300 sm:bg-base-100 sm:p-4 sm:shadow-sm">
      <span className={`grid size-11 shrink-0 place-items-center rounded-full ${tone}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className="font-heading text-2xl font-semibold leading-none text-secondary">{value ?? '—'}</p>
        <p className="mt-1 text-sm font-semibold">{label}</p>
      </div>
    </div>
  )
}
