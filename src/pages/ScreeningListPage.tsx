import { ClipboardCheck, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ScreeningStatusBadge } from '@/components/screening/ScreeningStatusBadge'
import { Card } from '@/components/ui/Card'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { TextField } from '@/components/ui/TextField'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagedQuery } from '@/hooks/usePagedQuery'
import { queueService } from '@/services/queueService'
import type { QueueEntry, QueueListQuery } from '@/types/opd'
import { formatTime, todayKey } from '@/utils/date'
import { formatAge, GENDER_LABELS } from '@/utils/patient'

const PAGE_SIZE = 20

export default function ScreeningListPage() {
  const [date, setDate] = useState(todayKey)
  const [searchText, setSearchText] = useState('')
  const [page, setPage] = useState(1)
  const search = useDebounce(searchText.trim(), 500)
  const query = useMemo<QueueListQuery>(
    () => ({ date, page, limit: PAGE_SIZE, search: search || undefined }),
    [date, page, search],
  )
  const { items, meta, status, error, reload } = usePagedQuery(queueService.list, query)

  const columns: Column<QueueEntry>[] = [
    {
      key: 'sl',
      header: 'Token',
      render: (entry) => <span className="badge badge-primary font-heading font-semibold">{entry.sl}</span>,
    },
    {
      key: 'patient',
      header: 'Patient',
      render: (entry) => (
        <div>
          <p className="font-semibold text-secondary">{entry.patient.name}</p>
          <p className="text-sm">
            {entry.patient.patientId} · {formatAge(entry.patient)} · {GENDER_LABELS[entry.patient.gender]} ·{' '}
            {formatTime(entry.createdAt)}
          </p>
        </div>
      ),
    },
    {
      key: 'doctor',
      header: 'Doctor',
      mobileHidden: true,
      render: (entry) => `${entry.doctor.name} · ${entry.department.name}`,
    },
    { key: 'status', header: 'Status', render: (entry) => <ScreeningStatusBadge type={entry.type} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (entry) => (
        <Link to={`/screening/${entry.id}`} className="btn btn-outline btn-primary btn-sm">
          {entry.type === 'SCREENING' ? 'Screen' : 'Open'}
        </Link>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={ClipboardCheck}
        title="Screening"
        description="Record vitals and the MIZAJ assessment before the patient sees the doctor."
      />
      <Card>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Day"
            type="date"
            value={date}
            onChange={(event) => {
              if (event.target.value) setDate(event.target.value)
              setPage(1)
            }}
          />
          <TextField
            label="Search"
            type="search"
            leading={<Search className="size-4" />}
            placeholder="Name, mobile or patient id"
            value={searchText}
            onChange={(event) => {
              setSearchText(event.target.value)
              setPage(1)
            }}
            hint={searchText.trim() !== search ? 'Searching…' : undefined}
          />
        </div>
      </Card>
      <DataTable
        columns={columns}
        rows={items}
        rowKey={(entry) => entry.id}
        status={status}
        errorMessage={error?.message}
        onRetry={reload}
        emptyTitle={search ? 'No patients match your search' : 'Nobody in the queue'}
        emptyDescription={search ? 'Try a different search.' : 'Registered patients appear here for screening.'}
      />
      {meta && meta.total > 0 && <Pagination meta={meta} disabled={status === 'loading'} onPageChange={setPage} />}
    </div>
  )
}
