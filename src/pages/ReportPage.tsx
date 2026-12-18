import { ArrowLeft, Printer } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { BedOccupancyReport, DepartmentCountsReport, OpdDailyCountReport } from '@/components/reports/MatrixReports'
import { MedicineRegisterReport } from '@/components/reports/MedicineRegisterReport'
import { RegisterReport } from '@/components/reports/RegisterReport'
import { REGISTER_REPORTS, type RegisterConfig, type RegisterKey } from '@/components/reports/registerReports'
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
  else if (report === 'medicine-register') body = <MedicineRegisterReport />
  else body = <OpdDailyCountReport />

  return (
    <div className="flex flex-col gap-3">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-gray-300 pb-3">
        <h1 className="text-xl font-bold text-black">{entry.title}</h1>
        <div className="flex gap-2">
          <Link to="/reports" className="btn btn-sm btn-outline">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Reports
          </Link>
          <button type="button" className="btn btn-sm btn-neutral" onClick={() => window.print()}>
            <Printer className="size-4" aria-hidden="true" />
            Print
          </button>
        </div>
      </div>
      {body}
    </div>
  )
}
