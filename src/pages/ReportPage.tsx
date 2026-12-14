import { ArrowLeft, Printer } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { BedOccupancyReport, DepartmentCountsReport, OpdDailyCountReport } from '@/components/reports/MatrixReports'
import { RegisterReport } from '@/components/reports/RegisterReport'
import { REGISTER_REPORTS, type RegisterConfig, type RegisterKey } from '@/components/reports/registerReports'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { REPORTS } from '@/utils/reports'

const isRegister = (key: string): key is RegisterKey => key in REGISTER_REPORTS

export default function ReportPage() {
  const { report = '' } = useParams()
  const entry = REPORTS.find((item) => item.key === report)
  if (!entry) return <Navigate to="/reports" replace />

  let body
  if (isRegister(report))
    body = <RegisterReport key={report} config={REGISTER_REPORTS[report] as RegisterConfig<unknown>} />
  else if (report === 'department-counts') body = <DepartmentCountsReport />
  else if (report === 'bed-occupancy') body = <BedOccupancyReport />
  else body = <OpdDailyCountReport />

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={entry.icon}
        title={entry.title}
        description={entry.description}
        actions={
          <>
            <Link to="/reports" className="btn btn-outline btn-primary no-print">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Reports
            </Link>
            <Button className="no-print" onClick={() => window.print()}>
              <Printer className="size-4" aria-hidden="true" />
              Print
            </Button>
          </>
        }
      />
      {body}
    </div>
  )
}
