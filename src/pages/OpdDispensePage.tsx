import { ArrowLeft, PackageCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { FormModal } from '@/components/ui/FormModal'
import { PageHeader } from '@/components/ui/PageHeader'
import { ResourceView } from '@/components/ui/ResourceView'
import { TextField } from '@/components/ui/TextField'
import { useResource } from '@/hooks/useResource'
import { opdMedicinesService } from '@/services/opdMedicinesService'
import { toast } from '@/stores/toastStore'
import type { OpdMedicineLine } from '@/types/opdMedicines'
import { formatDateTime } from '@/utils/date'
import { formatAge, GENDER_LABELS } from '@/utils/patient'

interface DispenseModalProps {
  prescriptionId: string
  line: OpdMedicineLine
  onSaved: () => void
  onClose: () => void
}

function DispenseModal({ prescriptionId, line, onSaved, onClose }: DispenseModalProps) {
  const [given, setGiven] = useState(String(line.qty))
  const [error, setError] = useState('')

  return (
    <FormModal
      title={`Give ${line.medicine}`}
      submitLabel="Mark as given"
      pendingLabel="Saving…"
      onClose={onClose}
      onSubmit={async () => {
        if (!/^\d+$/.test(given) || Number(given) < 1 || Number(given) > 1000) {
          setError('Enter 1 to 1000')
          return
        }
        await opdMedicinesService.dispense(prescriptionId, [{ id: line.id, givenQty: Number(given) }])
        onSaved()
      }}
    >
      <TextField
        label={`Quantity given (prescribed ${line.qty})`}
        type="number"
        inputMode="numeric"
        min={1}
        max={1000}
        value={given}
        error={error}
        onChange={(event) => {
          setGiven(event.target.value)
          setError('')
        }}
      />
    </FormModal>
  )
}

export default function OpdDispensePage() {
  const { prescriptionId = '' } = useParams()
  const sheet = useResource(opdMedicinesService.sheet, prescriptionId)
  const [giving, setGiving] = useState<OpdMedicineLine | null>(null)
  const patient = sheet.data?.patient

  const columns: Column<OpdMedicineLine>[] = [
    { key: 'medicine', header: 'Medicine', render: (line) => <span className="font-semibold">{line.medicine}</span> },
    { key: 'qty', header: 'Prescribed', render: (line) => line.qty },
    {
      key: 'given',
      header: 'Given',
      mobileHidden: true,
      render: (line) =>
        line.status === 'DISPENSED'
          ? `${line.givenQty}${line.givenByName ? ` by ${line.givenByName}` : ''}${line.givenTime ? ` · ${formatDateTime(line.givenTime)}` : ''}`
          : '—',
    },
    {
      key: 'status',
      header: 'Status',
      render: (line) =>
        !line.free ? (
          <span className="badge badge-neutral font-semibold">Not free</span>
        ) : line.status === 'DISPENSED' ? (
          <span className="badge badge-success font-semibold">Given</span>
        ) : (
          <span className="badge badge-warning font-semibold">Waiting</span>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (line) =>
        line.free && line.status === 'PENDING' ? (
          <Button className="btn-sm" onClick={() => setGiving(line)}>
            <PackageCheck className="size-4" aria-hidden="true" />
            Give
          </Button>
        ) : null,
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={PackageCheck}
        title={patient ? patient.name : 'OPD medicines'}
        description={
          patient && sheet.data
            ? `${patient.patientId} · ${formatAge(patient)} · ${GENDER_LABELS[patient.gender]} · Token ${sheet.data.token} · ${sheet.data.doctor}`
            : 'Give the free medicines prescribed by the doctor.'
        }
        actions={
          <Link to="/opd-pharmacy" className="btn btn-outline btn-primary">
            <ArrowLeft className="size-4" aria-hidden="true" />
            OPD pharmacy
          </Link>
        }
      />
      <ResourceView
        status={sheet.status}
        error={sheet.error}
        onRetry={sheet.reload}
        loadingMessage="Loading the prescription…"
      >
        {sheet.data && (
          <DataTable
            columns={columns}
            rows={sheet.data.lines}
            rowKey={(line) => line.id}
            status="success"
            onRetry={sheet.reload}
            emptyTitle="No medicines"
            emptyDescription="This prescription has no medicines."
          />
        )}
      </ResourceView>
      {giving && (
        <DispenseModal
          prescriptionId={prescriptionId}
          line={giving}
          onClose={() => setGiving(null)}
          onSaved={() => {
            setGiving(null)
            sheet.reload()
            toast.success('The medicine was marked as given')
          }}
        />
      )}
    </div>
  )
}
