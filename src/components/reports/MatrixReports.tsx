import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ResourceView } from '@/components/ui/ResourceView'
import { useResource } from '@/hooks/useResource'
import { reportsService } from '@/services/reportsService'
import { formatSheetKey, todayKey } from '@/utils/date'
import { FilterBar, FilterInput, FilterSelect } from './ReportFilters'
import { EmptyRow, ReportSheet } from './ReportSheet'

const MONTHS = ['Jan', 'Feb', 'March', 'April', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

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
  const [gender, setGender] = useParam('gender', '')
  const valid = /^\d{4}$/.test(year) && Number(year) >= 2000
  const query = useMemo(
    () => ({
      type: type === 'ipd' ? ('ipd' as const) : ('opd' as const),
      year: Number(year),
      gender: gender || undefined,
    }),
    [type, year, gender],
  )
  const { data, status, error, reload } = useResource(reportsService.departmentCounts, query)

  return (
    <div className="flex flex-col gap-4">
      <FilterBar>
        <FilterSelect
          label="Patients"
          options={[
            { value: 'opd', label: 'OPD' },
            { value: 'ipd', label: 'IPD' },
          ]}
          value={type}
          onChange={(event) => setType(event.target.value)}
        />
        <FilterInput
          label="Year"
          inputMode="numeric"
          maxLength={4}
          value={year}
          onChange={(event) => setYear(event.target.value)}
          error={valid ? undefined : 'Enter a year such as 2026.'}
        />
        <FilterSelect
          label="Gender"
          placeholder="All"
          options={[
            { value: 'male', label: 'Male' },
            { value: 'female', label: 'Female' },
          ]}
          value={gender}
          onChange={(event) => setGender(event.target.value)}
        />
      </FilterBar>
      {valid && (
        <ResourceView status={status} error={error} onRetry={reload} loadingMessage="Loading the report…">
          {data && (
            <ReportSheet
              title={`Central ${query.type.toUpperCase()} Register`}
              centered
              columnCount={13}
              notes={
                <>
                  <h3>
                    <i>
                      Patients in the calendar year ( 1st Jan. {year} - 31st Dec. {year})
                    </i>
                  </h3>
                  <h3 className="capitalize">Gender:{gender}</h3>
                </>
              }
              head={
                <tr>
                  <th className="w-1/4 !text-left">Department Name</th>
                  {MONTHS.map((month) => (
                    <th key={month}>{month}</th>
                  ))}
                </tr>
              }
            >
              {data.rows.length === 0 && <EmptyRow columnCount={13} />}
              {data.rows.map((row) => (
                <tr key={row.departmentId}>
                  <th className="!text-left">{row.department}</th>
                  {row.months.map((count, index) => (
                    <td key={MONTHS[index]}>{count || '-'}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <th></th>
                {MONTHS.map((month, index) => (
                  <th key={month}>{data.rows.reduce((sum, row) => sum + row.months[index], 0)}</th>
                ))}
              </tr>
            </ReportSheet>
          )}
        </ResourceView>
      )}
    </div>
  )
}

function MonthField({ month, onChange }: { month: string; onChange: (value: string) => void }) {
  return (
    <FilterBar>
      <FilterInput label="Month" type="month" value={month} onChange={(event) => onChange(event.target.value)} />
    </FilterBar>
  )
}

export function BedOccupancyReport() {
  const [month, setMonth] = useParam('month', todayKey().slice(0, 7))
  const valid = /^\d{4}-\d{2}$/.test(month)
  const { data, status, error, reload } = useResource(reportsService.bedOccupancy, month)

  return (
    <div className="flex flex-col gap-4">
      <MonthField month={month} onChange={setMonth} />
      {valid && (
        <ResourceView status={status} error={error} onRetry={reload} loadingMessage="Loading the report…">
          {data && (
            <ReportSheet
              title=" IPD Midnight Report "
              centered
              columnCount={4 + data.departments.length * 3}
              notes={
                <>
                  <h2>IPD midnight patient list of {month}</h2>
                  <h4>
                    <i>IPD UNIT:--- All</i>
                  </h4>
                </>
              }
              head={
                <>
                  <tr>
                    <th className="w-[120px]"></th>
                    <th colSpan={3}>Total</th>
                    {data.departments.map((department) => (
                      <th key={department.id} colSpan={3}>
                        {department.name}
                      </th>
                    ))}
                  </tr>
                  <tr>
                    <th className="w-1/5">Date Time</th>
                    {['Total', ...data.departments.map((department) => department.id)].flatMap((group) =>
                      ['DP', 'AP', 'MP.'].map((label) => <th key={`${group}-${label}`}>{label}</th>),
                    )}
                  </tr>
                </>
              }
            >
              {data.days.length === 0 && <EmptyRow columnCount={4 + data.departments.length * 3} />}
              {data.days.map((day) => (
                <tr key={day.date}>
                  <td>{formatSheetKey(day.date)}</td>
                  <td>{day.total.discharged}</td>
                  <td>{day.total.admitted}</td>
                  <td>{day.total.midnight}</td>
                  {data.departments.flatMap((department) => {
                    const counts = day.departments[department.id]
                    return [counts?.discharged ?? 0, counts?.admitted ?? 0, counts?.midnight ?? 0].map(
                      (value, index) => <td key={`${department.id}-${index}`}>{value}</td>,
                    )
                  })}
                </tr>
              ))}
            </ReportSheet>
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
      <MonthField month={month} onChange={setMonth} />
      {valid && (
        <ResourceView status={status} error={error} onRetry={reload} loadingMessage="Loading the report…">
          {data && (
            <ReportSheet
              title=" OPD Daily Report "
              centered
              columnCount={2 + data.departments.length}
              notes={
                <>
                  <h2>OPD Daily patient list of {month}</h2>
                  <h4>
                    <i>OPD UNIT:--- All</i>
                  </h4>
                </>
              }
              head={
                <>
                  <tr>
                    <th className="w-[120px]"></th>
                    <th>Total</th>
                    {data.departments.map((department) => (
                      <th key={department.id}>{department.name}</th>
                    ))}
                  </tr>
                  <tr>
                    <th className="w-1/5">Date Time</th>
                    <th>Total.</th>
                    {data.departments.map((department) => (
                      <th key={department.id}>Total.</th>
                    ))}
                  </tr>
                </>
              }
            >
              {data.days.length === 0 && <EmptyRow columnCount={2 + data.departments.length} />}
              {data.days.map((day) => (
                <tr key={day.date}>
                  <td>{formatSheetKey(day.date)}</td>
                  <td>{day.total}</td>
                  {data.departments.map((department) => (
                    <td key={department.id}>{day.departments[department.id] ?? 0}</td>
                  ))}
                </tr>
              ))}
            </ReportSheet>
          )}
        </ResourceView>
      )}
    </div>
  )
}
