import { Pencil, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { useResource } from '@/hooks/useResource'
import { bedSchema, wardSchema } from '@/schemas/setup'
import { bedsService } from '@/services/bedsService'
import { wardsService } from '@/services/wardsService'
import { toast } from '@/stores/toastStore'
import type { Bed, Ward } from '@/types/setup'
import { formatMoney } from '@/utils/money'
import { SetupFormModal } from './SetupFormModal'
import { SetupList, type SetupFilter, type SetupFormConfig } from './SetupList'

type WardDialog = { type: 'create' } | { type: 'edit'; ward: Ward } | null

const OCCUPANCY_FILTER = {
  name: 'occupied',
  label: 'Occupancy',
  placeholder: 'All',
  options: [
    { value: 'true', label: 'Occupied' },
    { value: 'false', label: 'Free' },
  ],
}

const BED_COLUMNS = [
  {
    key: 'bed',
    header: 'Bed',
    sortKey: 'bed',
    render: (row: Bed) => (
      <div>
        <p className="font-semibold text-secondary">{row.bed}</p>
        <p className="text-sm sm:hidden">
          {row.wardName} · {row.occupied ? 'Occupied' : 'Free'}
        </p>
      </div>
    ),
  },
  { key: 'ward', header: 'Ward', sortKey: 'ward', mobileHidden: true, render: (row: Bed) => row.wardName },
  { key: 'dailyRate', header: 'Daily rate', sortKey: 'dailyRate', render: (row: Bed) => formatMoney(row.dailyRate) },
  {
    key: 'occupied',
    header: 'Occupancy',
    mobileHidden: true,
    render: (row: Bed) => (
      <span className={`badge font-semibold ${row.occupied ? 'badge-warning' : 'badge-outline'}`}>
        {row.occupied ? 'Occupied' : 'Free'}
      </span>
    ),
  },
]

export function WardsBedsPanel() {
  const wards = useResource(wardsService.listManage, undefined)
  const [wardDialog, setWardDialog] = useState<WardDialog>(null)
  const [bedsVersion, setBedsVersion] = useState(0)

  const wardColumns: Column<Ward>[] = [
    {
      key: 'name',
      header: 'Ward',
      render: (ward) => (
        <div>
          <p className="font-semibold text-secondary">{ward.name}</p>
          <p className="text-sm sm:hidden">
            {ward.activeBedCount} of {ward.bedCount} beds active
          </p>
        </div>
      ),
    },
    {
      key: 'beds',
      header: 'Active beds',
      mobileHidden: true,
      render: (ward) => `${ward.activeBedCount} of ${ward.bedCount}`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (ward) => (
        <span className={`badge font-semibold ${ward.isActive ? 'badge-success' : 'badge-error'}`}>
          {ward.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (ward) => (
        <Button
          variant="outline"
          className="btn-sm"
          onClick={() => setWardDialog({ type: 'edit', ward })}
          aria-label={`Edit ${ward.name}`}
        >
          <Pencil className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Edit</span>
        </Button>
      ),
    },
  ]

  const wardOptions = useMemo(
    () => (wards.data ?? []).map((ward) => ({ value: String(ward.id), label: ward.name })),
    [wards.data],
  )
  const activeWardOptions = useMemo(
    () =>
      (wards.data ?? []).filter((ward) => ward.isActive).map((ward) => ({ value: String(ward.id), label: ward.name })),
    [wards.data],
  )
  const bedFilters = useMemo<SetupFilter[]>(
    () => [{ name: 'wardId', label: 'Ward', placeholder: 'All wards', options: wardOptions }, OCCUPANCY_FILTER],
    [wardOptions],
  )
  const bedForm = useMemo<SetupFormConfig<Bed>>(
    () => ({
      fields: [
        {
          name: 'wardId',
          label: 'Ward',
          type: 'select',
          placeholder: 'Choose a ward',
          options: activeWardOptions,
          lockOnEdit: true,
        },
        { name: 'bed', label: 'Bed label', maxLength: 10, placeholder: 'G1-7', hint: 'Unique within the ward.' },
        { name: 'dailyRate', label: 'Daily rate (₹)', type: 'number' },
      ],
      schema: bedSchema,
      activeLabel: 'Active (a bed with an admitted patient cannot be switched off)',
      initialValues: (row) => ({
        wardId: row ? String(row.wardId) : '',
        bed: row?.bed ?? '',
        dailyRate: row ? String(Number(row.dailyRate)) : '',
      }),
      save: (values, isActive, row) => {
        const payload = { bed: String(values.bed), dailyRate: Number(values.dailyRate) }
        return row
          ? bedsService.update(row.id, { ...payload, isActive })
          : bedsService.create({ ...payload, wardId: Number(values.wardId) })
      },
    }),
    [activeWardOptions],
  )

  const finishWard = (message: string) => {
    setWardDialog(null)
    toast.success(message)
    wards.reload()
    setBedsVersion((version) => version + 1)
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl text-secondary">Wards</h2>
          <Button onClick={() => setWardDialog({ type: 'create' })}>
            <Plus className="size-5" aria-hidden="true" />
            Add ward
          </Button>
        </div>
        <DataTable
          columns={wardColumns}
          rows={wards.data ?? []}
          rowKey={(ward) => ward.id}
          status={wards.status}
          errorMessage={wards.error?.message}
          onRetry={wards.reload}
          emptyTitle="No wards yet"
          emptyDescription="Add the first ward, then add its beds."
        />
      </section>

      <SetupList<Bed>
        key={bedsVersion}
        noun="bed"
        nounPlural="Beds"
        searchPlaceholder="Bed label or ward"
        columns={BED_COLUMNS}
        fetcher={bedsService.listManage}
        defaultSort="ward"
        rowLabel={(row) => `${row.bed} in ${row.wardName}`}
        form={bedForm}
        filters={bedFilters}
        addDisabled={activeWardOptions.length === 0}
        onChanged={wards.reload}
      />

      {wardDialog && (
        <SetupFormModal<Ward>
          title={wardDialog.type === 'edit' ? 'Edit ward' : 'Add ward'}
          noun="ward"
          fields={[{ name: 'name', label: 'Ward name', maxLength: 40, placeholder: 'General-3' }]}
          schema={wardSchema}
          initialValues={{ name: wardDialog.type === 'edit' ? wardDialog.ward.name : '' }}
          editing={wardDialog.type === 'edit'}
          initialActive={wardDialog.type === 'edit' ? (wardDialog.ward.isActive ?? true) : true}
          activeLabel="Active (a ward can be switched off only when all its beds are off)"
          onSave={(values, isActive) => {
            const name = String(values.name)
            return wardDialog.type === 'edit'
              ? wardsService.update(wardDialog.ward.id, { name, isActive })
              : wardsService.create({ name })
          }}
          onSaved={() => finishWard(wardDialog.type === 'edit' ? 'The ward was updated' : 'The ward was added')}
          onClose={() => setWardDialog(null)}
        />
      )}
    </div>
  )
}
