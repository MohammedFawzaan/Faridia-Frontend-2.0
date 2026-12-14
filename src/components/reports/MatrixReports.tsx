import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PrintHeading } from '@/components/accounts/PrintHeading'
import { ResourceView } from '@/components/ui/ResourceView'
import { EmptyState } from '@/components/ui/StateMessage'
import { SelectField } from '@/components/ui/SelectField'
import { TextField } from '@/components/ui/TextField'
import { useResource } from '@/hooks/useResource'
import { reportsService } from '@/services/reportsService'
import { todayKey } from '@/utils/date'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const TABLE = 'table table-xs print:text-[10px]'
const WRAPPER =
  'overflow-x-auto rounded-box border border-base-300 bg-base-100 print:overflow-visible print:rounded-none print:border-0'

const useParam = (name: string, fallback: string) => {
  const [params, setParams] = useSearchParams()
  const set = (value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }
  return [params.get(name) ?? fallback, set] as const
}

export function DepartmentCountsReport() {
  const [year, setYear] = useParam('year', todayKey().slice(0, 4))
  const [type, setType] = useParam('type', 'opd')
  const valid = /^\d{4}$/.test(year) && Number(year) >= 2000
  const query = useMemo(
    () => ({ type: type === 'ipd' ? ('ipd' as const) : ('opd' as const), year: Number(year) }),
    [type, year],
  )
  const { data, status, error, reload } = useResource(reportsService.departmentCounts, query)

  return (
    <div className="flex flex-col gap-4">
      <PrintHeading title={`${query.type.toUpperCase()} patients by department`} period={`Year ${year}`} />
      <div className="no-print grid gap-3 sm:grid-cols-2">
        <SelectField
          label="Patients"
          options={[
            { value: 'opd', label: 'OPD' },
            { value: 'ipd', label: 'IPD' },
          ]}
          value={type}
          onChange={(event) => setType(event.target.value)}
        />
        <TextField
          label="Year"
          inputMode="numeric"
          maxLength={4}
          value={year}
          onChange={(event) => setYear(event.target.value)}
          error={valid ? undefined : 'Enter a year such as 2026.'}
        />
      </div>
      {valid && (
        <ResourceView status={status} error={error} onRetry={reload} loadingMessage="Loading the report…">
          {data &&
            (data.rows.length === 0 ? (
              <EmptyState title="Nothing to show" description="No patients were registered in this year." />
            ) : (
              <div className={WRAPPER}>
                <table className={TABLE}>
                  <thead className="bg-primary/10 text-secondary">
                    <tr>
                      <th>Department</th>
                      {MONTHS.map((month) => (
                        <th key={month} className="text-right">
                          {month}
                        </th>
                      ))}
                      <th className="text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.rows.map((row) => (
                      <tr key={row.departmentId}>
                        <td className="font-semibold">{row.department}</td>
                        {row.months.map((count, index) => (
                          <td key={MONTHS[index]} className="text-right">
                            {count || '—'}
                          </td>
                        ))}
                        <td className="text-right font-semibold">{row.total}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="font-semibold text-secondary">
                      <td>All departments</td>
                      {MONTHS.map((month, index) => (
                        <td key={month} className="text-right">
                          {data.rows.reduce((sum, row) => sum + row.months[index], 0)}
                        </td>
                      ))}
                      <td className="text-right">{data.rows.reduce((sum, row) => sum + row.total, 0)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ))}
        </ResourceView>
      )}
    </div>
  )
}

function MonthField({ month, onChange }: { month: string; onChange: (value: string) => void }) {
  return (
    <div className="no-print max-w-xs">
      <TextField label="Month" type="month" value={month} onChange={(event) => onChange(event.target.value)} />
    </div>
  )
}

export function BedOccupancyReport() {
  const [month, setMonth] = useParam('month', todayKey().slice(0, 7))
  const valid = /^\d{4}-\d{2}$/.test(month)
  const { data, status, error, reload } = useResource(reportsService.bedOccupancy, month)

  return (
    <div className="flex flex-col gap-4">
      <PrintHeading title="IPD bed occupancy" period={month} />
      <MonthField month={month} onChange={setMonth} />
      <p className="text-sm font-medium">
        A = admitted that day, D = discharged that day, M = patients in the hospital at midnight.
      </p>
      {valid && (
        <ResourceView status={status} error={error} onRetry={reload} loadingMessage="Loading the report…">
          {data && (
            <div className={WRAPPER}>
              <table className={TABLE}>
                <thead className="bg-primary/10 text-secondary">
                  <tr>
                    <th rowSpan={2}>Date</th>
                    <th colSpan={3} className="text-center">
                      All
                    </th>
                    {data.departments.map((department) => (
                      <th key={department.id} colSpan={3} className="text-center">
                        {department.name}
                      </th>
                    ))}
                  </tr>
                  <tr>
                    {['all', ...data.departments.map((department) => String(department.id))].flatMap((key) =>
                      ['A', 'D', 'M'].map((letter) => (
                        <th key={`${key}${letter}`} className="text-right">
                          {letter}
                        </th>
                      )),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {data.days.map((day) => (
                    <tr key={day.date}>
                      <td className="font-semibold">{day.date.slice(8)}</td>
                      <td className="text-right">{day.total.admitted}</td>
                      <td className="text-right">{day.total.discharged}</td>
                      <td className="text-right">{day.total.midnight}</td>
                      {data.departments.flatMap((department) => {
                        const counts = day.departments[department.id]
                        return [counts?.admitted ?? 0, counts?.discharged ?? 0, counts?.midnight ?? 0].map(
                          (count, index) => (
                            <td key={`${department.id}${index}`} className="text-right">
                              {count}
                            </td>
                          ),
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </ResourceView>
      )}
    </div>
  )
}

export function OpdDailyCountReport() {
  const [month, setMonth] = useParam('month', todayKey().slice(0, 7))
  const valid = /^\d{4}-\d{2}$/.test(month)
  const { data, status, error, reload } = useResource(reportsService.opdDailyCount, month)

  return (
    <div className="flex flex-col gap-4">
      <PrintHeading title="OPD patients per day" period={month} />
      <MonthField month={month} onChange={setMonth} />
      {valid && (
        <ResourceView status={status} error={error} onRetry={reload} loadingMessage="Loading the report…">
          {data && (
            <div className={WRAPPER}>
              <table className={TABLE}>
                <thead className="bg-primary/10 text-secondary">
                  <tr>
                    <th>Date</th>
                    <th className="text-right">Total</th>
                    {data.departments.map((department) => (
                      <th key={department.id} className="text-right">
                        {department.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.days.map((day) => (
                    <tr key={day.date}>
                      <td className="font-semibold">{day.date.slice(8)}</td>
                      <td className="text-right font-semibold">{day.total}</td>
                      {data.departments.map((department) => (
                        <td key={department.id} className="text-right">
                          {day.departments[department.id] ?? 0}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="font-semibold text-secondary">
                    <td>Month</td>
                    <td className="text-right">{data.days.reduce((sum, day) => sum + day.total, 0)}</td>
                    {data.departments.map((department) => (
                      <td key={department.id} className="text-right">
                        {data.days.reduce((sum, day) => sum + (day.departments[department.id] ?? 0), 0)}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </ResourceView>
      )}
    </div>
  )
}
