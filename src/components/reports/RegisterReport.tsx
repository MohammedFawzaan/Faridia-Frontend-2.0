import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Alert } from '@/components/ui/Alert'
import { ResourceView } from '@/components/ui/ResourceView'
import { useDebounce } from '@/hooks/useDebounce'
import { useResource } from '@/hooks/useResource'
import { departmentsService } from '@/services/departmentsService'
import { otRoomsService } from '@/services/otRoomsService'
import { rangeError } from '@/utils/accounts'
import { todayKey } from '@/utils/date'
import { FilterBar, FilterDateRange, FilterInput, FilterSelect } from './ReportFilters'
import { EmptyRow, ReportSheet, SheetHeadRow } from './ReportSheet'
import type { RegisterConfig } from './registerReports'

const fetchRooms = (enabled: boolean) => (enabled ? otRoomsService.list() : Promise.resolve([]))

interface RegisterBodyProps<T> {
  config: RegisterConfig<T>
  from: string
  to: string
  departmentId: string
  roomId: string
  roomName: string
  search: string
}

function RegisterBody<T>({ config, from, to, departmentId, roomId, roomName, search }: RegisterBodyProps<T>) {
  const query = useMemo(
    () => ({
      from,
      to,
      departmentId: departmentId ? Number(departmentId) : undefined,
      roomId: roomId ? Number(roomId) : undefined,
      search: search || undefined,
    }),
    [from, to, departmentId, roomId, search],
  )
  const { data, status, error, reload } = useResource(config.fetch, query)
  const period = { from, to }

  return (
    <ResourceView status={status} error={error} onRetry={reload} loadingMessage="Loading the report…">
      {data && (
        <div className="flex flex-col gap-3">
          {data.truncated && (
            <Alert kind="warning" title="Only the first rows are shown" className="no-print">
              Choose a shorter period or a department to see the rest.
            </Alert>
          )}
          <ReportSheet
            title={config.rooms ? roomName : config.title}
            recognition={config.recognition}
            notes={config.notes?.(period)}
            columnCount={config.columns.length}
            head={<SheetHeadRow headers={config.columns.map((column) => column.header)} />}
          >
            {data.rows.length === 0 && <EmptyRow columnCount={config.columns.length} />}
            {data.rows.map((row, index) => (
              <tr key={index}>
                {config.columns.map((column) => (
                  <td key={column.header}>{column.render(row, index, period)}</td>
                ))}
              </tr>
            ))}
          </ReportSheet>
        </div>
      )}
    </ResourceView>
  )
}

export function RegisterReport<T>({ config }: { config: RegisterConfig<T> }) {
  const [params, setParams] = useSearchParams()
  const today = todayKey()
  const from = params.get('from') ?? today
  const to = config.filter === 'day' ? from : (params.get('to') ?? today)
  const departmentId = params.get('departmentId') ?? ''
  const roomId = params.get('roomId') ?? ''
  const searchText = params.get('search') ?? ''
  const search = useDebounce(searchText.trim(), 500)
  const departments = useResource(departmentsService.list, config.departmentType)
  const rooms = useResource(fetchRooms, Boolean(config.rooms))
  const error = config.filter === 'day' ? (from ? null : 'Choose the day.') : rangeError(from, to)
  const roomName = (rooms.data ?? []).find((room) => String(room.id) === roomId)?.name ?? ''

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
      <FilterBar>
        {config.filter === 'day' ? (
          <FilterInput
            label="Day"
            type="date"
            value={from}
            onChange={(event) => update({ from: event.target.value })}
          />
        ) : (
          <FilterDateRange from={from} to={to} error={error} onChange={update} />
        )}
        {config.departmentType && (
          <FilterSelect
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
        {config.rooms && (
          <FilterSelect
            label="OT room"
            placeholder="All OT rooms"
            options={(rooms.data ?? []).map((room) => ({ value: String(room.id), label: room.name }))}
            value={roomId}
            onChange={(event) => update({ roomId: event.target.value })}
          />
        )}
        {config.filter === 'range-search' && (
          <FilterInput
            wide
            label="Search"
            type="search"
            placeholder="Name, mobile or patient id"
            value={searchText}
            onChange={(event) => update({ search: event.target.value })}
            hint={searchText.trim() !== search ? 'Searching…' : undefined}
          />
        )}
      </FilterBar>
      {!error && (
        <RegisterBody
          config={config}
          from={from}
          to={to}
          departmentId={departmentId}
          roomId={roomId}
          roomName={roomName}
          search={search}
        />
      )}
    </div>
  )
}
