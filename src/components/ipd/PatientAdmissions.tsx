import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Pagination } from '@/components/ui/Pagination'
import { usePagedQuery } from '@/hooks/usePagedQuery'
import { admissionsService } from '@/services/admissionsService'
import type { AdmissionListItem, AdmissionListQuery } from '@/types/admission'
import { formatDateTime } from '@/utils/date'

const PAGE_SIZE = 5

const COLUMNS: Column<AdmissionListItem>[] = [
  {
    key: 'ipd',
    header: 'IPD no.',
    render: (row) => <span className="badge badge-primary font-heading font-semibold">{row.yearIpdId}</span>,
  },
  {
    key: 'stay',
    header: 'Stay',
    render: (row) => (
      <div>
        <p className="font-semibold text-secondary">{row.department.name}</p>
        <p className="text-sm">{row.bed ? `${row.bed.wardName} · ${row.bed.bed}` : 'No bed'}</p>
      </div>
    ),
  },
  {
    key: 'diagnosis',
    header: 'Diagnosis',
    mobileHidden: true,
    render: (row) => <span className="line-clamp-2 max-w-xs">{row.preDiagnosis}</span>,
  },
  {
    key: 'dates',
    header: 'Admitted',
    mobileHidden: true,
    render: (row) => (
      <div>
        <p>{formatDateTime(row.createdAt)}</p>
        {row.releaseDate && <p className="text-sm">Discharged {formatDateTime(row.releaseDate)}</p>}
      </div>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => (
      <span className={`badge font-semibold ${row.status === 'ADMITTED' ? 'badge-success' : 'badge-neutral'}`}>
        {row.status === 'ADMITTED' ? 'Admitted' : 'Discharged'}
      </span>
    ),
  },
]

export function PatientAdmissions({ patientId }: { patientId: string }) {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const query = useMemo<AdmissionListQuery>(
    () => ({ patientId, status: 'all', page, limit: PAGE_SIZE }),
    [patientId, page],
  )
  const { items, meta, status, error, reload } = usePagedQuery(admissionsService.list, query)

  return (
    <div className="flex flex-col gap-3">
      <DataTable
        columns={COLUMNS}
        rows={items}
        rowKey={(row) => row.id}
        status={status}
        errorMessage={error?.message}
        onRetry={reload}
        onRowClick={(row) => navigate(`/admissions/${row.id}`)}
        emptyTitle="No IPD admissions yet"
        emptyDescription="Admissions of this patient appear here after they are admitted from the OPD queue."
      />
      {meta && meta.total > 0 && <Pagination meta={meta} disabled={status === 'loading'} onPageChange={setPage} />}
    </div>
  )
}
