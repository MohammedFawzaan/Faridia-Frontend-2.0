import { ArrowRight, BarChart3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { REPORTS } from '@/utils/reports'

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        icon={BarChart3}
        title="Reports"
        description="Registers and counts for the hospital. Collections and discounts are under Accounts."
      />
      <ul className="grid gap-y-1 divide-y divide-base-300 sm:grid-cols-2 sm:gap-4 sm:divide-y-0 xl:grid-cols-3">
        {REPORTS.map(({ key, title, description, icon: Icon }) => (
          <li key={key}>
            <Link
              to={`/reports/${key}`}
              className="group flex items-center gap-4 py-3 transition sm:rounded-box sm:border sm:border-base-300 sm:bg-base-100 sm:p-4 sm:shadow-sm sm:hover:border-primary"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-box bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-content">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="flex-1">
                <span className="block font-semibold text-secondary">{title}</span>
                <span className="block text-sm">{description}</span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-primary" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
