import { DoorOpen, Plus, Search, Siren, UserCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { NewEmergencyModal } from '@/components/emergency/NewEmergencyModal'
import { PatientAvatar } from '@/components/patients/PatientAvatar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { StatTile } from '@/components/ui/StatTile'
import { Tabs } from '@/components/ui/Tabs'
import { TextField } from '@/components/ui/TextField'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagedQuery } from '@/hooks/usePagedQuery'
import { useResource } from '@/hooks/useResource'
import { emergencyService } from '@/services/emergencyService'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/stores/toastStore'
import type { EmergencyListItem, EmergencyListQuery, EmergencyListStatus } from '@/types/emergency'
import { formatDateTime } from '@/utils/date'
import { EmergencyStatusBadge } from '@/components/emergency/EmergencyStatusBadge'
import { formatAge, GENDER_LABELS } from '@/utils/patient'
import { ADMISSION_ROLES } from '@/utils/roles'

const PAGE_SIZE = 20

const TABS: { value: EmergencyListStatus; label: string; icon: typeof Siren }[] = [
  { value: 'active', label: 'Active', icon: Siren },
  { value: 'admitted', label: 'Admitted', icon: UserCheck },
  { value: 'released', label: 'Released', icon: DoorOpen },
]

export default function EmergencyListPage() {
  const navigate = useNavigate()
  const role = useAuthStore((state) => state.user?.role)
  const canRegister = role ? ADMISSION_ROLES.includes(role) : false
  const [status, setStatus] = useState<EmergencyListStatus>('active')
  const [searchText, setSearchText] = useState('')
  const [page, setPage] = useState(1)
  const [registering, setRegistering] = useState(false)

  const search = useDebounce(searchText.trim(), 500)
  const query = useMemo<EmergencyListQuery>(
    () => ({ page, limit: PAGE_SIZE, status, search: search || undefined }),
    [page, status, search],
  )
  const visits = usePagedQuery(emergencyService.list, query)
  const summary = useResource(emergencyService.summary, undefined)

  const columns: Column<EmergencyListItem>[] = [
    {
      key: 'number',
      header: 'ER no.',
      mobileHidden: true,
      render: (row) => (
        <span className="badge badge-primary badge-lg font-heading font-semibold">{row.yearEId ?? '—'}</span>
      ),
    },
    {
      key: 'patient',
      header: 'Patient',
      render: (row) => (
        <div className="flex items-center gap-3">
          <PatientAvatar patient={row.patient} size="sm" className="hidden sm:inline-flex" />
          <div className="min-w-0">
            <p className="font-semibold text-secondary">{row.patient.name}</p>
            <p className="text-sm">
              {row.patient.patientId} · {formatAge(row.patient)} · {GENDER_LABELS[row.patient.gender]}
            </p>
            <p className="text-sm sm:hidden">
              ER {row.yearEId ?? '—'} · {row.department.name}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'symptom',
      header: 'Symptoms',
      mobileHidden: true,
      render: (row) => <span className="line-clamp-2 max-w-xs">{row.symptom}</span>,
    },
    { key: 'department', header: 'Department', mobileHidden: true, render: (row) => row.department.name },
    {
      key: 'when',
      header: status === 'released' ? 'Released' : 'Arrived',
      render: (row) => (
        <div>
          <p className="font-medium">
            {status === 'released' && row.releasedAt ? formatDateTime(row.releasedAt) : formatDateTime(row.createdAt)}
          </p>
          {status === 'all' && <EmergencyStatusBadge status={row.status} />}
        </div>
      ),
    },
  ]

  const emptyText: Record<EmergencyListStatus, string> = {
    active: 'No active emergency visits',
    admitted: 'No emergency patients were admitted',
    released: 'No released emergency patients',
    all: 'No emergency visits',
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={Siren}
        title="Emergency"
        description="Emergency visits with their charges, bill, release or admission to IPD."
        actions={
          canRegister ? (
            <Button onClick={() => setRegistering(true)}>
              <Plus className="size-5" aria-hidden="true" />
              Register emergency
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-3 gap-2 sm:gap-4" aria-label="Emergency summary">
        <StatTile label="Active" value={summary.data?.active ?? null} icon={Siren} tone="bg-primary/10 text-primary" />
        <StatTile
          label="Admitted today"
          value={summary.data?.admitted ?? null}
          icon={UserCheck}
          tone="bg-warning/30 text-warning-content"
        />
        <StatTile
          label="Released today"
          value={summary.data?.releasedToday ?? null}
          icon={DoorOpen}
          tone="bg-success/15 text-success"
        />
      </div>

      <div className="overflow-x-auto pb-1">
        <Tabs
          tabs={TABS}
          active={status}
          onChange={(value) => {
            setStatus(value)
            setPage(1)
          }}
        />
      </div>

      <Card>
        <TextField
          label="Search"
          type="search"
          leading={<Search className="size-4" />}
          placeholder="Name, mobile, patient id or ER no."
          value={searchText}
          onChange={(event) => {
            setSearchText(event.target.value)
            setPage(1)
          }}
          hint={searchText.trim() !== search ? 'Searching…' : undefined}
        />
      </Card>

      <DataTable
        columns={columns}
        rows={visits.items}
        rowKey={(row) => row.id}
        onRowClick={(row) => navigate(`/emergency/${row.id}`)}
        status={visits.status}
        errorMessage={visits.error?.message}
        onRetry={visits.reload}
        emptyTitle={search ? 'No visits match your search' : emptyText[status]}
        emptyDescription={search ? 'Try a different search.' : 'Emergency visits appear here as they are registered.'}
      />

      {visits.meta && visits.meta.total > 0 && (
        <Pagination meta={visits.meta} disabled={visits.status === 'loading'} onPageChange={setPage} />
      )}

      {registering && (
        <NewEmergencyModal
          onClose={() => setRegistering(false)}
          onCreated={(emergency) => {
            setRegistering(false)
            toast.success('The emergency visit was registered')
            navigate(`/emergency/${emergency.id}`)
          }}
        />
      )}
    </div>
  )
}
