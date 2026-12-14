import { Pill } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { TextField } from '@/components/ui/TextField'
import { useResource } from '@/hooks/useResource'
import { opdMedicinesService } from '@/services/opdMedicinesService'
import type { PendingOpdPatient } from '@/types/opdMedicines'
import { todayKey } from '@/utils/date'
import { formatAge, GENDER_LABELS } from '@/utils/patient'

const columns: Column<PendingOpdPatient>[] = [
  {
    key: 'token',
    header: 'Token',
    render: (row) => <span className="badge badge-primary font-heading font-semibold">{row.token}</span>,
  },
  {
    key: 'patient',
    header: 'Patient',
    render: (row) => (
      <div>
        <p className="font-semibold text-secondary">{row.patient.name}</p>
        <p className="text-sm">
          {row.patient.patientId} · {formatAge(row.patient)} · {GENDER_LABELS[row.patient.gender]}
        </p>
      </div>
    ),
  },
  { key: 'doctor', header: 'Doctor', mobileHidden: true, render: (row) => row.doctor },
  {
    key: 'pending',
    header: 'Waiting',
    render: (row) => <span className="badge badge-warning font-semibold">{row.pendingCount} to give</span>,
  },
  {
    key: 'actions',
    header: 'Actions',
    render: (row) => (
      <Link to={`/opd-pharmacy/${row.prescriptionId}`} className="btn btn-outline btn-primary btn-sm">
        Open
      </Link>
    ),
  },
]

export default function OpdPharmacyPage() {
  const [date, setDate] = useState(todayKey)
  const pending = useResource(opdMedicinesService.pending, date)

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={Pill}
        title="OPD pharmacy"
        description="Patients who have free medicines waiting to be given."
      />
      <Card>
        <div className="max-w-xs">
          <TextField
            label="Day"
            type="date"
            value={date}
            onChange={(event) => {
              if (event.target.value) setDate(event.target.value)
            }}
          />
        </div>
      </Card>
      <DataTable
        columns={columns}
        rows={pending.data ?? []}
        rowKey={(row) => row.prescriptionId}
        status={pending.status}
        errorMessage={pending.error?.message}
        onRetry={pending.reload}
        emptyTitle="No medicines waiting"
        emptyDescription="Patients appear here after the doctor prescribes free medicines."
      />
    </div>
  )
}
