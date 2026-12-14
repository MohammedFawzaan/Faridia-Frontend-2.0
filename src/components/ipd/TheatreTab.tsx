import { Baby, DoorOpen, Pencil, Plus, Scissors } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { FormModal } from '@/components/ui/FormModal'
import { ResourceView } from '@/components/ui/ResourceView'
import { Section } from '@/components/ui/Section'
import { SelectField } from '@/components/ui/SelectField'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { TextField } from '@/components/ui/TextField'
import { useForm } from '@/hooks/useForm'
import { useResource } from '@/hooks/useResource'
import { babyRecordSchema, otBookingSchema } from '@/schemas/ipd'
import { otRoomsService } from '@/services/otRoomsService'
import { theatreService } from '@/services/theatreService'
import { toast } from '@/stores/toastStore'
import type { Admission } from '@/types/admission'
import type { UserRole } from '@/types/auth'
import type { BabyRecord, BabySex, OtBooking } from '@/types/theatre'
import { formatDateTime } from '@/utils/date'
import { OT_ROLES } from '@/utils/roles'

const SEX_OPTIONS: { value: BabySex; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'others', label: 'Others' },
]

const istInput = (value: Date) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata', dateStyle: 'short', timeStyle: 'short' })
    .format(value)
    .replace(' ', 'T')

function BookingModal({ ipdId, onClose, onSaved }: { ipdId: number; onClose: () => void; onSaved: () => void }) {
  const rooms = useResource(otRoomsService.list, undefined)
  const form = useForm({ otId: '', otNote: '' }, otBookingSchema)
  return (
    <FormModal
      title="Book an OT room"
      submitLabel="Book"
      pendingLabel="Booking…"
      onClose={onClose}
      onFieldErrors={form.setErrors}
      onSubmit={async () => {
        const values = form.check()
        if (!values) return
        await theatreService.book(ipdId, { otId: Number(values.otId), otNote: values.otNote || undefined })
        onSaved()
      }}
    >
      <SelectField
        label="OT room"
        placeholder={rooms.status === 'loading' ? 'Loading…' : 'Choose a room'}
        options={(rooms.data ?? []).map((room) => ({ value: String(room.id), label: room.name }))}
        required
        {...form.bind('otId')}
      />
      <TextAreaField label="Note" maxLength={1000} {...form.bind('otNote')} />
    </FormModal>
  )
}

function NoteModal({ booking, onClose, onSaved }: { booking: OtBooking; onClose: () => void; onSaved: () => void }) {
  const form = useForm({ otNote: booking.otNote ?? '' }, otBookingSchema.pick({ otNote: true }))
  return (
    <FormModal
      title={`OT note · ${booking.room.name}`}
      submitLabel="Save"
      pendingLabel="Saving…"
      onClose={onClose}
      onFieldErrors={form.setErrors}
      onSubmit={async () => {
        const values = form.check()
        if (!values) return
        await theatreService.updateBooking(booking.ipdId, booking.id, { otNote: values.otNote })
        onSaved()
      }}
    >
      <TextAreaField label="Note" maxLength={1000} {...form.bind('otNote')} />
    </FormModal>
  )
}

function BabyModal({
  admission,
  record,
  onClose,
  onSaved,
}: {
  admission: Admission
  record?: BabyRecord
  onClose: () => void
  onSaved: () => void
}) {
  const [now] = useState(() => new Date())
  const form = useForm(
    {
      motherName: record?.motherName ?? admission.patient.name,
      fatherName: record?.fatherName ?? '',
      motherAge: record ? String(record.motherAge) : String(admission.patient.age),
      babySex: record?.babySex ?? 'male',
      babyWeight: record?.babyWeight ?? '',
      bornAt: istInput(record ? new Date(record.bornAt) : now),
      remark: record?.remark ?? '',
    },
    babyRecordSchema,
  )
  return (
    <FormModal
      title={record ? 'Edit baby record' : 'Add baby record'}
      submitLabel="Save"
      pendingLabel="Saving…"
      onClose={onClose}
      onFieldErrors={form.setErrors}
      onSubmit={async () => {
        const values = form.check()
        if (!values) return
        const payload = {
          motherName: values.motherName,
          fatherName: values.fatherName,
          motherAge: Number(values.motherAge),
          babySex: values.babySex as BabySex,
          babyWeight: Number(values.babyWeight),
          bornAt: values.bornAt,
          remark: values.remark || undefined,
        }
        if (record) await theatreService.updateBaby(admission.id, record.id, payload)
        else await theatreService.addBaby(admission.id, payload)
        onSaved()
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Mother's name" maxLength={90} required {...form.bind('motherName')} />
        <TextField label="Father's name" maxLength={90} required {...form.bind('fatherName')} />
        <TextField label="Mother's age" inputMode="numeric" maxLength={2} required {...form.bind('motherAge')} />
        <SelectField label="Baby's sex" options={SEX_OPTIONS} required {...form.bind('babySex')} />
        <TextField label="Baby's weight (kg)" inputMode="decimal" required {...form.bind('babyWeight')} />
        <TextField label="Born at" type="datetime-local" required {...form.bind('bornAt')} />
      </div>
      <TextAreaField label="Remarks" maxLength={1000} {...form.bind('remark')} />
    </FormModal>
  )
}

export function TheatreTab({ admission, role }: { admission: Admission; role: UserRole }) {
  const bookings = useResource(theatreService.bookings, admission.id)
  const babies = useResource(theatreService.babies, admission.id)
  const canWrite = OT_ROLES.includes(role)
  const [booking, setBooking] = useState(false)
  const [editing, setEditing] = useState<OtBooking | null>(null)
  const [releasing, setReleasing] = useState<OtBooking | null>(null)
  const [baby, setBaby] = useState<BabyRecord | 'new' | null>(null)

  return (
    <div className="flex flex-col gap-8">
      <Section title="Operation theatre" description="OT rooms this patient was booked into.">
        {canWrite && (
          <div>
            <Button variant="outline" onClick={() => setBooking(true)}>
              <Plus className="size-4" aria-hidden="true" />
              Book OT
            </Button>
          </div>
        )}
        <ResourceView
          status={bookings.status}
          error={bookings.error}
          onRetry={bookings.reload}
          loadingMessage="Loading the OT bookings…"
        >
          {(bookings.data ?? []).length === 0 ? (
            <p className="font-medium">No OT booking yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {bookings.data?.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-3 border-l-4 border-primary/40 pl-3"
                >
                  <div>
                    <p className="flex items-center gap-2 font-semibold text-secondary">
                      <Scissors className="size-4" aria-hidden="true" />
                      {item.room.name}
                      <span
                        className={`badge font-semibold ${item.status === 'booked' ? 'badge-warning' : 'badge-success'}`}
                      >
                        {item.status === 'booked' ? 'In OT' : 'Released'}
                      </span>
                    </p>
                    {item.otNote && <p className="whitespace-pre-wrap font-medium">{item.otNote}</p>}
                    <p className="text-sm">
                      Booked {formatDateTime(item.createdAt)} by {item.createdByName}
                      {item.releasedAt ? ` · released ${formatDateTime(item.releasedAt)}` : ''}
                    </p>
                  </div>
                  {canWrite && (
                    <div className="flex gap-2">
                      <Button variant="outline" className="btn-sm" onClick={() => setEditing(item)}>
                        <Pencil className="size-4" aria-hidden="true" />
                        Note
                      </Button>
                      {item.status === 'booked' && (
                        <Button variant="outline" className="btn-sm" onClick={() => setReleasing(item)}>
                          <DoorOpen className="size-4" aria-hidden="true" />
                          Release
                        </Button>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </ResourceView>
      </Section>

      <Section title="Baby records" description="Births recorded for this admission.">
        {canWrite && (
          <div>
            <Button variant="outline" onClick={() => setBaby('new')}>
              <Plus className="size-4" aria-hidden="true" />
              Add baby record
            </Button>
          </div>
        )}
        <ResourceView
          status={babies.status}
          error={babies.error}
          onRetry={babies.reload}
          loadingMessage="Loading the baby records…"
        >
          {(babies.data ?? []).length === 0 ? (
            <p className="font-medium">No baby record yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {babies.data?.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-3 border-l-4 border-primary/40 pl-3"
                >
                  <div>
                    <p className="flex items-center gap-2 font-semibold text-secondary">
                      <Baby className="size-4" aria-hidden="true" />
                      {SEX_OPTIONS.find((option) => option.value === item.babySex)?.label} · {item.babyWeight} kg
                    </p>
                    <p className="font-medium">
                      Mother {item.motherName} ({item.motherAge}) · Father {item.fatherName}
                    </p>
                    {item.remark && <p className="whitespace-pre-wrap font-medium">{item.remark}</p>}
                    <p className="text-sm">
                      Born {formatDateTime(item.bornAt)} · recorded by {item.createdByName}
                    </p>
                  </div>
                  {canWrite && (
                    <Button variant="outline" className="btn-sm" onClick={() => setBaby(item)}>
                      <Pencil className="size-4" aria-hidden="true" />
                      Edit
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </ResourceView>
      </Section>

      {booking && (
        <BookingModal
          ipdId={admission.id}
          onClose={() => setBooking(false)}
          onSaved={() => {
            setBooking(false)
            toast.success('The OT booking was added')
            bookings.reload()
          }}
        />
      )}
      {editing && (
        <NoteModal
          booking={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            toast.success('The OT note was saved')
            bookings.reload()
          }}
        />
      )}
      {releasing && (
        <ConfirmDialog
          title="Release from the OT"
          message={`Mark the patient as out of ${releasing.room.name}?`}
          confirmLabel="Release"
          pendingLabel="Releasing…"
          onClose={() => setReleasing(null)}
          onConfirm={async () => {
            await theatreService.updateBooking(releasing.ipdId, releasing.id, { release: true })
            setReleasing(null)
            toast.success('The patient was released from the OT')
            bookings.reload()
          }}
        />
      )}
      {baby && (
        <BabyModal
          admission={admission}
          record={baby === 'new' ? undefined : baby}
          onClose={() => setBaby(null)}
          onSaved={() => {
            setBaby(null)
            toast.success('The baby record was saved')
            babies.reload()
          }}
        />
      )}
    </div>
  )
}
