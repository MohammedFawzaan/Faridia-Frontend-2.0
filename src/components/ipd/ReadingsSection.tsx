import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { FormModal } from '@/components/ui/FormModal'
import { Section } from '@/components/ui/Section'
import { Spinner } from '@/components/ui/Loaders'
import { SelectField } from '@/components/ui/SelectField'
import { ErrorState } from '@/components/ui/StateMessage'
import { TextField } from '@/components/ui/TextField'
import { useForm } from '@/hooks/useForm'
import { useResource } from '@/hooks/useResource'
import { activitiesService } from '@/services/activitiesService'
import { toast } from '@/stores/toastStore'
import type { Admission } from '@/types/admission'
import type { UserRole } from '@/types/auth'
import type { ActivityDefinition, ActivityRecord } from '@/types/ipd'
import { formatDateTime } from '@/utils/date'
import { checkReading } from '@/utils/readings'
import { ACTIVITY_ROLES } from '@/utils/roles'
import { z } from 'zod'

const readingsSchema = z.record(z.string(), z.string().trim().max(20, 'At most 20 characters'))

interface ReadingsFormProps {
  ipdId: number
  definitions: ActivityDefinition[]
  onSaved: () => void
  onClose: () => void
}

const keyOf = (definition: ActivityDefinition) => `a${definition.id}`

function ReadingsForm({ ipdId, definitions, onSaved, onClose }: ReadingsFormProps) {
  const form = useForm(Object.fromEntries(definitions.map((definition) => [keyOf(definition), ''])), readingsSchema)

  return (
    <FormModal
      title="Record readings"
      submitLabel="Save readings"
      pendingLabel="Saving…"
      onClose={onClose}
      onFieldErrors={form.setErrors}
      onSubmit={async () => {
        if (!form.check()) return
        const entries = definitions
          .filter((definition) => form.values[keyOf(definition)].trim() !== '')
          .map((definition) => ({ activityId: definition.id, input: form.values[keyOf(definition)].trim() }))
        const problems: Record<string, string> = {}
        for (const definition of definitions) {
          const value = form.values[keyOf(definition)].trim()
          const problem = value && definition.inputType === 'text' ? checkReading(definition.key, value) : null
          if (problem) problems[keyOf(definition)] = problem
        }
        if (Object.keys(problems).length) {
          form.setErrors(problems)
          return
        }
        if (entries.length === 0) {
          form.setErrors({ [keyOf(definitions[0])]: 'Enter at least one reading' })
          return
        }
        await activitiesService.add(ipdId, entries)
        onSaved()
      }}
    >
      <p className="font-medium">Fill in only the readings you took. Empty ones are skipped.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {definitions.map((definition) => {
          const label =
            definition.unit && definition.unit !== '.' ? `${definition.name} (${definition.unit})` : definition.name
          return definition.inputType === 'select' && definition.options ? (
            <SelectField
              key={definition.id}
              label={label}
              placeholder="Not taken"
              options={definition.options.map((option) => ({ value: option, label: option }))}
              {...form.bind(keyOf(definition))}
            />
          ) : (
            <TextField
              key={definition.id}
              label={label}
              placeholder={definition.placeholder}
              maxLength={20}
              {...form.bind(keyOf(definition))}
            />
          )
        })}
      </div>
    </FormModal>
  )
}

function ReadingsModal({ ipdId, onSaved, onClose }: Omit<ReadingsFormProps, 'definitions'>) {
  const definitions = useResource(activitiesService.definitions, undefined)
  if (definitions.status === 'success' && definitions.data?.length) {
    return <ReadingsForm ipdId={ipdId} definitions={definitions.data} onSaved={onSaved} onClose={onClose} />
  }
  return (
    <FormModal
      title="Record readings"
      submitLabel="Save readings"
      pendingLabel="Saving…"
      onClose={onClose}
      onSubmit={async () => undefined}
      disabled
    >
      {definitions.status === 'loading' ? (
        <Spinner message="Loading the readings list…" />
      ) : definitions.status === 'error' ? (
        <ErrorState
          description={definitions.error?.message ?? 'The readings list could not be loaded.'}
          onRetry={definitions.reload}
        />
      ) : (
        <p className="font-medium">No readings are set up yet. Ask the administrator.</p>
      )}
    </FormModal>
  )
}

interface ReadingsSectionProps {
  admission: Admission
  role: UserRole
}

export function ReadingsSection({ admission, role }: ReadingsSectionProps) {
  const readings = useResource(activitiesService.list, admission.id)
  const [recording, setRecording] = useState(false)
  const canRecord = ACTIVITY_ROLES.includes(role) && admission.status === 'ADMITTED'

  const columns: Column<ActivityRecord>[] = [
    { key: 'time', header: 'Time', mobileHidden: true, render: (row) => formatDateTime(row.createdAt) },
    {
      key: 'activity',
      header: 'Reading',
      render: (row) => (
        <div>
          <p className="font-semibold text-secondary">{row.activity.name}</p>
          <p className="text-sm sm:hidden">
            {formatDateTime(row.createdAt)} · {row.createdByName}
          </p>
        </div>
      ),
    },
    {
      key: 'value',
      header: 'Value',
      render: (row) => (
        <span className="font-semibold">
          {row.input}
          {row.unit && row.unit !== '.' ? ` ${row.unit}` : ''}
        </span>
      ),
    },
    { key: 'by', header: 'Recorded by', mobileHidden: true, render: (row) => row.createdByName },
  ]

  return (
    <Section title="Readings" description="Vitals and other readings taken by the nurses.">
      {canRecord && (
        <div>
          <Button onClick={() => setRecording(true)}>
            <Plus className="size-5" aria-hidden="true" />
            Record readings
          </Button>
        </div>
      )}
      <DataTable
        columns={columns}
        rows={readings.data ?? []}
        rowKey={(row) => row.id}
        status={readings.status}
        errorMessage={readings.error?.message}
        onRetry={readings.reload}
        emptyTitle="No readings yet"
        emptyDescription="Readings such as heart rate and temperature appear here once recorded."
      />
      {recording && (
        <ReadingsModal
          ipdId={admission.id}
          onClose={() => setRecording(false)}
          onSaved={() => {
            setRecording(false)
            toast.success('The readings were saved')
            readings.reload()
          }}
        />
      )}
    </Section>
  )
}
