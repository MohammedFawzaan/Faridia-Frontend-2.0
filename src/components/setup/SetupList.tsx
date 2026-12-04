import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState, type ChangeEvent } from 'react'
import type { ZodType } from 'zod'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Pagination } from '@/components/ui/Pagination'
import { SelectField, type SelectOption } from '@/components/ui/SelectField'
import { TextField } from '@/components/ui/TextField'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagedQuery } from '@/hooks/usePagedQuery'
import { toast } from '@/stores/toastStore'
import type { Page, SortOrder } from '@/types/api'
import type { SetupQuery, SetupRow, SetupValues } from '@/types/setup'
import { SetupFormModal, type SetupField } from './SetupFormModal'

export interface SetupFilter {
  name: string
  label: string
  placeholder: string
  options: SelectOption[]
}

export interface SetupFormConfig<T> {
  fields: SetupField[]
  schema: ZodType<SetupValues>
  initialValues: (row?: T) => SetupValues
  save: (values: SetupValues, isActive: boolean, row?: T) => Promise<T>
  activeLabel?: string
}

interface SetupListProps<T extends SetupRow> {
  noun: string
  nounPlural: string
  searchPlaceholder: string
  columns: Column<T>[]
  fetcher: (query: SetupQuery) => Promise<Page<T>>
  defaultSort: string
  rowLabel: (row: T) => string
  form: SetupFormConfig<T>
  remove?: (row: T) => Promise<void>
  filters?: SetupFilter[]
  addDisabled?: boolean
  onChanged?: () => void
}

type Dialog<T> = { type: 'create' } | { type: 'edit'; row: T } | null

const PAGE_SIZE = 10
const STATUS_FILTER = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

export function SetupList<T extends SetupRow>({
  noun,
  nounPlural,
  searchPlaceholder,
  columns,
  fetcher,
  defaultSort,
  rowLabel,
  form,
  remove,
  filters = [],
  addDisabled = false,
  onChanged,
}: SetupListProps<T>) {
  const [searchText, setSearchText] = useState('')
  const [status, setStatus] = useState<'active' | 'inactive' | ''>('')
  const [filterValues, setFilterValues] = useState<Record<string, string>>({})
  const [sortBy, setSortBy] = useState(defaultSort)
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc')
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState<Dialog<T>>(null)
  const [removing, setRemoving] = useState<T | null>(null)

  const search = useDebounce(searchText.trim(), 500)
  const query = useMemo<SetupQuery>(() => {
    const extra = Object.fromEntries(Object.entries(filterValues).filter(([, value]) => value !== ''))
    return {
      ...extra,
      page,
      limit: PAGE_SIZE,
      search: search || undefined,
      isActive: status ? status === 'active' : undefined,
      sortBy,
      sortOrder,
    }
  }, [page, search, status, filterValues, sortBy, sortOrder])
  const { items, meta, status: queryStatus, error, reload } = usePagedQuery(fetcher, query)
  const filtered = Boolean(search || status || Object.values(filterValues).some(Boolean))

  const handleSort = (sortKey: string) => {
    if (sortKey === sortBy) {
      setSortOrder((current) => (current === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(sortKey)
      setSortOrder('asc')
    }
    setPage(1)
  }

  const handleStatus = (event: ChangeEvent<HTMLSelectElement>) => {
    setStatus(event.target.value as 'active' | 'inactive' | '')
    setPage(1)
  }

  const handleFilter = (name: string) => (event: ChangeEvent<HTMLSelectElement>) => {
    setFilterValues((current) => ({ ...current, [name]: event.target.value }))
    setPage(1)
  }

  const finish = (message: string) => {
    setDialog(null)
    toast.success(message)
    reload()
    onChanged?.()
  }

  const allColumns: Column<T>[] = [
    ...columns,
    ...(remove
      ? []
      : [
          {
            key: 'status',
            header: 'Status',
            render: (row: T) => (
              <span className={`badge font-semibold ${row.isActive ? 'badge-success' : 'badge-error'}`}>
                {row.isActive ? 'Active' : 'Inactive'}
              </span>
            ),
          },
        ]),
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="btn-sm"
            onClick={() => setDialog({ type: 'edit', row })}
            aria-label={`Edit ${rowLabel(row)}`}
          >
            <Pencil className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Edit</span>
          </Button>
          {remove && (
            <Button
              variant="outline"
              className="btn-sm"
              onClick={() => setRemoving(row)}
              aria-label={`Delete ${rowLabel(row)}`}
            >
              <Trash2 className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Delete</span>
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl text-secondary">{nounPlural}</h2>
        <Button onClick={() => setDialog({ type: 'create' })} disabled={addDisabled}>
          <Plus className="size-5" aria-hidden="true" />
          Add {noun}
        </Button>
      </div>

      <Card>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className={filters.length > 1 ? '' : 'lg:col-span-2'}>
            <TextField
              label="Search"
              type="search"
              leading={<Search className="size-4" />}
              placeholder={searchPlaceholder}
              value={searchText}
              onChange={(event) => {
                setSearchText(event.target.value)
                setPage(1)
              }}
              hint={searchText.trim() !== search ? 'Searching…' : undefined}
            />
          </div>
          {filters.map((filter) => (
            <SelectField
              key={filter.name}
              label={filter.label}
              placeholder={filter.placeholder}
              options={filter.options}
              value={filterValues[filter.name] ?? ''}
              onChange={handleFilter(filter.name)}
            />
          ))}
          {!remove && (
            <SelectField
              label="Status"
              placeholder="All"
              options={STATUS_FILTER}
              value={status}
              onChange={handleStatus}
            />
          )}
        </div>
      </Card>

      <DataTable
        columns={allColumns}
        rows={items}
        rowKey={(row) => row.id}
        status={queryStatus}
        errorMessage={error?.message}
        onRetry={reload}
        emptyTitle={
          filtered ? `No ${nounPlural.toLowerCase()} match your search` : `No ${nounPlural.toLowerCase()} yet`
        }
        emptyDescription={
          filtered ? 'Try a different search or clear the filters.' : `Add the first ${noun} to get started.`
        }
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
      />

      {meta && meta.total > 0 && <Pagination meta={meta} disabled={queryStatus === 'loading'} onPageChange={setPage} />}

      {dialog && (
        <SetupFormModal<T>
          title={dialog.type === 'edit' ? `Edit ${noun}` : `Add ${noun}`}
          noun={noun}
          fields={form.fields}
          schema={form.schema}
          initialValues={form.initialValues(dialog.type === 'edit' ? dialog.row : undefined)}
          editing={dialog.type === 'edit'}
          initialActive={dialog.type === 'edit' ? (dialog.row.isActive ?? true) : true}
          activeLabel={form.activeLabel}
          onSave={(values, isActive) => form.save(values, isActive, dialog.type === 'edit' ? dialog.row : undefined)}
          onSaved={() => finish(dialog.type === 'edit' ? `The ${noun} was updated` : `The ${noun} was added`)}
          onClose={() => setDialog(null)}
        />
      )}
      {removing && remove && (
        <ConfirmDialog
          title={`Delete this ${noun}?`}
          message={`${rowLabel(removing)} will be removed for good.`}
          confirmLabel="Delete"
          pendingLabel="Deleting…"
          tone="error"
          onConfirm={async () => {
            await remove(removing)
            setRemoving(null)
            finish(`The ${noun} was deleted`)
          }}
          onClose={() => setRemoving(null)}
        />
      )}
    </section>
  )
}
