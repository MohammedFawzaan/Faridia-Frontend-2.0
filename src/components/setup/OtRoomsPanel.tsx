import { otRoomSchema } from '@/schemas/setup'
import { otRoomsService } from '@/services/otRoomsService'
import type { OtRoomAdmin } from '@/types/setup'
import { SetupList, type SetupFormConfig } from './SetupList'

const FORM: SetupFormConfig<OtRoomAdmin> = {
  fields: [{ name: 'name', label: 'OT room', maxLength: 255 }],
  schema: otRoomSchema,
  initialValues: (row) => ({ name: row?.name ?? '' }),
  save: (values, _isActive, row) => {
    const payload = { name: String(values.name) }
    return row ? otRoomsService.update(row.id, payload) : otRoomsService.create(payload)
  },
}

const COLUMNS = [
  {
    key: 'name',
    header: 'OT room',
    sortKey: 'name',
    render: (row: OtRoomAdmin) => <span className="font-semibold text-secondary">{row.name}</span>,
  },
]

export function OtRoomsPanel() {
  return (
    <SetupList<OtRoomAdmin>
      noun="OT room"
      nounPlural="OT rooms"
      searchPlaceholder="OT room"
      columns={COLUMNS}
      fetcher={otRoomsService.listManage}
      defaultSort="name"
      rowLabel={(row) => row.name}
      form={FORM}
      remove={(row) => otRoomsService.remove(row.id)}
    />
  )
}
