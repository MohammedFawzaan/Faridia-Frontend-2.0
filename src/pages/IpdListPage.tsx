import { BedDouble, ClipboardCheck, Pill, Search, UserCheck, UserMinus } from 'lucide-react'
import { useMemo, useState, type ChangeEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PatientAvatar } from '@/components/patients/PatientAvatar'
import { Card } from '@/components/ui/Card'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { SelectField } from '@/components/ui/SelectField'
import { StatTile } from '@/components/ui/StatTile'
import { Tabs } from '@/components/ui/Tabs'
import { TextField } from '@/components/ui/TextField'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagedQuery } from '@/hooks/usePagedQuery'
import { useResource } from '@/hooks/useResource'
import { admissionsService } from '@/services/admissionsService'
import { departmentsService } from '@/services/departmentsService'
import { ipdMedicinesService } from '@/services/ipdMedicinesService'
import { wardsService } from '@/services/wardsService'
import { useAuthStore } from '@/stores/authStore'
import type { AdmissionListItem, AdmissionListQuery } from '@/types/admission'
import type { PendingMedicinePatient } from '@/types/ipd'
import { formatDateTime } from '@/utils/date'
import { formatAge, GENDER_LABELS } from '@/utils/patient'
import { ADMISSION_ROLES, MEDICINE_DISPATCH_ROLES } from '@/utils/roles'

const PAGE_SIZE = 20

type TabValue = 'admitted' | 'discharged' | 'medicines'

const fetchPending = (enabled: boolean): Promise<PendingMedicinePatient[]> =>
  enabled ? ipdMedicinesService.pending() : Promise.resolve([])

export default function IpdListPage() {
  const navigate = useNavigate()
  const role = useAuthStore((state) => state.user?.role)
  const canAdmit = role ? ADMISSION_ROLES.includes(role) : false
  const canDispense = role ? MEDICINE_DISPATCH_ROLES.includes(role) : false

  const [tab, setTab] = useState<TabValue>('admitted')
  const [departmentId, setDepartmentId] = useState('')
  const [wardId, setWardId] = useState('')
  const [searchText, setSearchText] = useState('')
  const [page, setPage] = useState(1)

  const search = useDebounce(searchText.trim(), 500)
  const listTab = tab === 'medicines' ? 'admitted' : tab
  const query = useMemo<AdmissionListQuery>(
    () => ({
      page,
      limit: PAGE_SIZE,
      status: listTab,
      departmentId: departmentId ? Number(departmentId) : undefined,
      wardId: wardId ? Number(wardId) : undefined,
      search: search || undefined,
    }),
    [page, listTab, departmentId, wardId, search],
  )
  const admissions = usePagedQuery(admissionsService.list, query)
  const summary = useResource(admissionsService.summary, undefined)
  const pending = useResource(fetchPending, canDispense && tab === 'medicines')
  const departments = useResource(departmentsService.list, 'IPD')
  const wards = useResource(wardsService.list, undefined)
  const filtered = Boolean(search || departmentId || wardId)

  const handleFilter = (setter: (value: string) => void) => (event: ChangeEvent<HTMLSelectElement>) => {
    setter(event.target.value)
    setPage(1)
  }

  const columns: Column<AdmissionListItem>[] = [
    {
      key: 'ipd',
      header: 'IPD no.',
      mobileHidden: true,
      render: (row) => <span className="badge badge-primary badge-lg font-heading font-semibold">{row.yearIpdId}</span>,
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
              IPD {row.yearIpdId} · {row.bed ? `${row.bed.wardName} ${row.bed.bed}` : 'No bed'} · {row.department.name}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'bed',
      header: 'Ward and bed',
      mobileHidden: true,
      render: (row) => (row.bed ? `${row.bed.wardName} · ${row.bed.bed}` : '—'),
    },
    { key: 'department', header: 'Department', mobileHidden: true, render: (row) => row.department.name },
    {
      key: 'diagnosis',
      header: 'Diagnosis',
      mobileHidden: true,
      render: (row) => <span className="line-clamp-2 max-w-xs">{row.preDiagnosis}</span>,
    },
    {
      key: 'dates',
      header: tab === 'discharged' ? 'Discharged' : 'Admitted',
      render: (row) => (
        <div>
          <p className="font-medium">
            {tab === 'discharged' && row.releaseDate ? formatDateTime(row.releaseDate) : formatDateTime(row.createdAt)}
          </p>
          {row.dischargeRequested && row.status === 'ADMITTED' && (
            <span className="badge badge-warning mt-1 font-semibold">Discharge requested</span>
          )}
        </div>
      ),
    },
  ]

  const pendingColumns: Column<PendingMedicinePatient>[] = [
    {
      key: 'patient',
      header: 'Patient',
      render: (row) => (
        <div>
          <p className="font-semibold text-secondary">{row.patient.name}</p>
          <p className="text-sm">
            {row.patient.patientId} · IPD {row.yearIpdId}
          </p>
        </div>
      ),
    },
    { key: 'bed', header: 'Ward and bed', render: (row) => (row.bed ? `${row.bed.wardName} · ${row.bed.bed}` : '—') },
    {
      key: 'pending',
      header: 'Waiting',
      render: (row) => <span className="badge badge-warning font-semibold">{row.pendingCount} to dispense</span>,
    },
  ]

  const tabs = [
    { value: 'admitted' as const, label: 'Admitted', icon: UserCheck },
    { value: 'discharged' as const, label: 'Discharged', icon: UserMinus },
    ...(canDispense ? [{ value: 'medicines' as const, label: 'Medicines to dispense', icon: Pill }] : []),
  ]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={BedDouble}
        title="IPD"
        description="Patients admitted to the wards, with their care, bill and discharge."
        actions={
          canAdmit ? (
            <Link to="/queue" className="btn btn-outline btn-primary">
              Admit a patient from the queue
            </Link>
          ) : undefined
        }
      />

      <div className="grid grid-cols-3 gap-2 sm:gap-4" aria-label="IPD summary">
        <StatTile
          label="Admitted"
          value={summary.data?.admitted ?? null}
          icon={UserCheck}
          tone="bg-primary/10 text-primary"
        />
        <StatTile
          label="Discharge requested"
          value={summary.data?.dischargeRequested ?? null}
          icon={ClipboardCheck}
          tone="bg-warning/30 text-warning-content"
        />
        <StatTile
          label="Discharged today"
          value={summary.data?.dischargedToday ?? null}
          icon={UserMinus}
          tone="bg-success/15 text-success"
        />
      </div>

      <div className="overflow-x-auto pb-1">
        <Tabs
          tabs={tabs}
          active={tab}
          onChange={(value) => {
            setTab(value)
            setPage(1)
          }}
        />
      </div>

      {tab === 'medicines' ? (
        <DataTable
          columns={pendingColumns}
          rows={pending.data ?? []}
          rowKey={(row) => row.ipdId}
          onRowClick={(row) => navigate(`/admissions/${row.ipdId}`)}
          status={pending.status}
          errorMessage={pending.error?.message}
          onRetry={pending.reload}
          emptyTitle="Nothing to dispense"
          emptyDescription="Patients with medicines waiting for the pharmacy appear here."
        />
      ) : (
        <>
          <Card>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="lg:col-span-2">
                <TextField
                  label="Search"
                  type="search"
                  leading={<Search className="size-4" />}
                  placeholder="Name, mobile, patient id or IPD no."
                  value={searchText}
                  onChange={(event) => {
                    setSearchText(event.target.value)
                    setPage(1)
                  }}
                  hint={searchText.trim() !== search ? 'Searching…' : undefined}
                />
              </div>
              <SelectField
                label="Department"
                placeholder="All departments"
                options={(departments.data ?? []).map((item) => ({ value: String(item.id), label: item.name }))}
                value={departmentId}
                onChange={handleFilter(setDepartmentId)}
              />
              <SelectField
                label="Ward"
                placeholder="All wards"
                options={(wards.data ?? []).map((item) => ({ value: String(item.id), label: item.name }))}
                value={wardId}
                onChange={handleFilter(setWardId)}
              />
            </div>
          </Card>

          <DataTable
            columns={columns}
            rows={admissions.items}
            rowKey={(row) => row.id}
            onRowClick={(row) => navigate(`/admissions/${row.id}`)}
            status={admissions.status}
            errorMessage={admissions.error?.message}
            onRetry={admissions.reload}
            emptyTitle={
              filtered ? 'No patients match' : tab === 'discharged' ? 'No discharged patients' : 'No patients admitted'
            }
            emptyDescription={
              filtered
                ? 'Try a different search or clear the filters.'
                : tab === 'discharged'
                  ? 'Discharged patients appear here.'
                  : 'Admit a patient from the OPD queue and they appear here.'
            }
          />

          {admissions.meta && admissions.meta.total > 0 && (
            <Pagination meta={admissions.meta} disabled={admissions.status === 'loading'} onPageChange={setPage} />
          )}
        </>
      )}
    </div>
  )
}
