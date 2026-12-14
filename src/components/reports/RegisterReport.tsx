import { Search } from 'lucide-react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DateRangeFields } from '@/components/accounts/DateRangeFields'
import { Alert } from '@/components/ui/Alert'
import { ResourceView } from '@/components/ui/ResourceView'
import { SelectField } from '@/components/ui/SelectField'
import { EmptyState } from '@/components/ui/StateMessage'
import { TextField } from '@/components/ui/TextField'
import { useDebounce } from '@/hooks/useDebounce'
import { useResource } from '@/hooks/useResource'
import { departmentsService } from '@/services/departmentsService'
import { rangeError } from '@/utils/accounts'
import { todayKey } from '@/utils/date'
import { PrintHeading } from '@/components/accounts/PrintHeading'
import type { RegisterConfig } from './registerReports'
import { ReportTable } from './ReportTable'

function RegisterBody<T>({
  config,
  from,
  to,
  departmentId,
  search,
}: {
  config: RegisterConfig<T>
  from: string
  to: string
  departmentId: string
  search: string
}) {
  const query = useMemo(
    () => ({ from, to, departmentId: departmentId ? Number(departmentId) : undefined, search: search || undefined }),
    [from, to, departmentId, search],
  )
  const { data, status, error, reload } = useResource(config.fetch, query)
  return (
    <ResourceView status={status} error={error} onRetry={reload} loadingMessage="Loading the report…">
      {data &&
        (data.rows.length === 0 ? (
          <EmptyState title="Nothing to show" description="No records match this selection." />
        ) : (
          <div className="flex flex-col gap-3">
            {data.truncated && (
              <Alert kind="warning" title="Only the first rows are shown">
                Choose a shorter period or a department to see the rest.
              </Alert>
            )}
            <ReportTable columns={config.columns} rows={data.rows} rowKey={(_, index) => index} />
            <p className="px-1 font-semibold text-secondary">Total: {data.total}</p>
          </div>
        ))}
    </ResourceView>
  )
}

export function RegisterReport<T>({ config }: { config: RegisterConfig<T> }) {
  const [params, setParams] = useSearchParams()
  const today = todayKey()
  const from = params.get('from') ?? today
  const to = config.filter === 'day' ? from : (params.get('to') ?? today)
  const departmentId = params.get('departmentId') ?? ''
  const searchText = params.get('search') ?? ''
  const search = useDebounce(searchText.trim(), 500)
  const departments = useResource(departmentsService.list, config.departmentType)
  const error = config.filter === 'day' ? (from ? null : 'Choose the day.') : rangeError(from, to)

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setParams(next, { replace: true })
  }

  return (
    <div className="flex flex-col gap-4">
      <PrintHeading title={config.title} period={config.filter === 'day' ? from : `${from} to ${to}`} />
      <div className="no-print flex flex-col gap-3">
        {config.filter === 'day' ? (
          <div className="max-w-xs">
            <TextField
              label="Day"
              type="date"
              value={from}
              onChange={(event) => update({ from: event.target.value })}
            />
          </div>
        ) : (
          <DateRangeFields from={from} to={to} error={error} onChange={update} />
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {config.departmentType && (
            <SelectField
              label="Department"
              placeholder="All departments"
              options={(departments.data ?? []).map((department) => ({
                value: String(department.id),
                label: department.name,
              }))}
              value={departmentId}
              onChange={(event) => update({ departmentId: event.target.value })}
            />
          )}
          {config.filter === 'range-search' && (
            <TextField
              label="Search"
              type="search"
              leading={<Search className="size-4" />}
              placeholder="Name, mobile or patient id"
              value={searchText}
              onChange={(event) => update({ search: event.target.value })}
              hint={searchText.trim() !== search ? 'Searching…' : undefined}
            />
          )}
        </div>
      </div>
      {!error && <RegisterBody config={config} from={from} to={to} departmentId={departmentId} search={search} />}
    </div>
  )
}
