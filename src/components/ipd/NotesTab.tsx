import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { FormModal } from '@/components/ui/FormModal'
import { ResourceView } from '@/components/ui/ResourceView'
import { Section } from '@/components/ui/Section'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { useForm } from '@/hooks/useForm'
import { useResource } from '@/hooks/useResource'
import { noteSchema } from '@/schemas/ipd'
import { notesService } from '@/services/notesService'
import { toast } from '@/stores/toastStore'
import type { Admission } from '@/types/admission'
import type { UserRole } from '@/types/auth'
import type { Note, NoteType, WritableNoteType } from '@/types/ipd'
import { formatDateTime } from '@/utils/date'
import { DOCTOR_NOTE_ROLES, RECORD_NOTE_ROLES } from '@/utils/roles'

interface NoteSectionProps {
  ipdId: number
  title: string
  description: string
  emptyText: string
  notes: Note[]
  noteType: NoteType
  canAdd: boolean
  addLabel: string
  onAdded: () => void
}

interface NoteModalProps {
  ipdId: number
  title: string
  label: string
  noteType: NoteType
  onSaved: () => void
  onClose: () => void
}

function NoteModal({ ipdId, title, label, noteType, onSaved, onClose }: NoteModalProps) {
  const form = useForm({ details: '' }, noteSchema)

  return (
    <FormModal
      title={title}
      submitLabel="Add"
      pendingLabel="Adding…"
      onClose={onClose}
      onFieldErrors={form.setErrors}
      onSubmit={async () => {
        const checked = form.check()
        if (!checked) return
        await notesService.create(ipdId, { noteType: noteType as WritableNoteType, details: checked.details })
        onSaved()
      }}
    >
      <TextAreaField label={label} maxLength={500} required {...form.bind('details')} />
    </FormModal>
  )
}

function NoteSection({
  ipdId,
  title,
  description,
  emptyText,
  notes,
  noteType,
  canAdd,
  addLabel,
  onAdded,
}: NoteSectionProps) {
  const [adding, setAdding] = useState(false)

  return (
    <Section title={title} description={description}>
      {canAdd && (
        <div>
          <Button variant="outline" onClick={() => setAdding(true)}>
            <Plus className="size-4" aria-hidden="true" />
            {addLabel}
          </Button>
        </div>
      )}
      {notes.length === 0 ? (
        <p className="font-medium">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {notes.map((note) => (
            <li key={note.id} className="border-l-4 border-primary/40 pl-3">
              <p className="whitespace-pre-wrap font-medium">{note.details}</p>
              <p className="text-sm">
                {formatDateTime(note.createdAt)}
                {note.doctor ? ` · ${note.doctor.name}` : note.createdByName ? ` · ${note.createdByName}` : ''}
                {note.subtype ? ` · ${note.subtype}` : ''}
              </p>
            </li>
          ))}
        </ul>
      )}
      {adding && (
        <NoteModal
          ipdId={ipdId}
          title={addLabel}
          label="Note"
          noteType={noteType}
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false)
            toast.success('The note was added')
            onAdded()
          }}
        />
      )}
    </Section>
  )
}

interface NotesTabProps {
  admission: Admission
  role: UserRole
}

export function NotesTab({ admission, role }: NotesTabProps) {
  const notes = useResource(notesService.list, admission.id)
  const all = notes.data ?? []
  const of = (type: NoteType) => all.filter((note) => note.noteType === type)
  const canDoctorNote = DOCTOR_NOTE_ROLES.includes(role)
  const canRecord = RECORD_NOTE_ROLES.includes(role)

  return (
    <ResourceView status={notes.status} error={notes.error} onRetry={notes.reload} loadingMessage="Loading the notes…">
      <div className="flex flex-col gap-8">
        <NoteSection
          ipdId={admission.id}
          title="Doctor notes"
          description="Daily progress notes written by the doctors."
          emptyText="No doctor notes yet."
          notes={of('doctor_note')}
          noteType="doctor_note"
          canAdd={canDoctorNote}
          addLabel="Add doctor note"
          onAdded={notes.reload}
        />
        <NoteSection
          ipdId={admission.id}
          title="History"
          description="Brief history, printed on the discharge slip."
          emptyText="No history added yet."
          notes={of('history')}
          noteType="history"
          canAdd={canRecord}
          addLabel="Add history"
          onAdded={notes.reload}
        />
        <NoteSection
          ipdId={admission.id}
          title="Condition"
          description="Condition at discharge, printed on the discharge slip."
          emptyText="No condition added yet."
          notes={of('condition')}
          noteType="condition"
          canAdd={canRecord}
          addLabel="Add condition"
          onAdded={notes.reload}
        />
        <NoteSection
          ipdId={admission.id}
          title="Advice"
          description="Advice given at discharge, printed on the discharge slip."
          emptyText="No advice added yet."
          notes={of('advice')}
          noteType="advice"
          canAdd={canRecord}
          addLabel="Add advice"
          onAdded={notes.reload}
        />
        <Section title="Diagnosis history" description="Every time the diagnosis was updated, newest first.">
          {of('diagnosis').length === 0 ? (
            <p className="font-medium">The diagnosis has not been updated since admission.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {of('diagnosis').map((note) => (
                <li key={note.id} className="border-l-4 border-primary/40 pl-3">
                  <p className="font-medium">{note.details}</p>
                  <p className="text-sm">
                    {formatDateTime(note.createdAt)}
                    {note.doctor ? ` · ${note.doctor.name}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </ResourceView>
  )
}
