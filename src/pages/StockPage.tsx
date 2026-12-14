import { PackageCheck, PackagePlus, Search } from 'lucide-react'
import { useMemo, useState, type ChangeEvent } from 'react'
import { ReceiveStockModal } from '@/components/stock/ReceiveStockModal'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { SelectField } from '@/components/ui/SelectField'
import { TextField } from '@/components/ui/TextField'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagedQuery } from '@/hooks/usePagedQuery'
import { medicineStockService } from '@/services/medicineStockService'
import { toast } from '@/stores/toastStore'
import type { SortOrder } from '@/types/api'
import type { StockListQuery, StockRow, StockSortField } from '@/types/stock'

const PAGE_SIZE = 10
const STATUS_FILTER = [
  { value: 'available', label: 'In stock' },
  { value: 'out', label: 'Out of stock' },
]

export default function StockPage() {
  const [searchText, setSearchText] = useState('')
  const [status, setStatus] = useState<'out' | 'available' | ''>('')
  const [sortBy, setSortBy] = useState<StockSortField>('name')
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc')
  const [page, setPage] = useState(1)
  const [receiving, setReceiving] = useState<StockRow | null>(null)

  const search = useDebounce(searchText.trim(), 500)
  const query = useMemo<StockListQuery>(
    () => ({ page, limit: PAGE_SIZE, search: search || undefined, status: status || undefined, sortBy, sortOrder }),
    [page, search, status, sortBy, sortOrder],
  )
  const { items, meta, status: queryStatus, error, reload } = usePagedQuery(medicineStockService.list, query)
  const filtered = Boolean(search || status)

  const handleSort = (sortKey: string) => {
    if (sortKey === sortBy) {
      setSortOrder((current) => (current === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(sortKey as StockSortField)
      setSortOrder('asc')
    }
    setPage(1)
  }

  const handleStatus = (event: ChangeEvent<HTMLSelectElement>) => {
    setStatus(event.target.value as 'out' | 'available' | '')
    setPage(1)
  }

  const columns: Column<StockRow>[] = [
    {
      key: 'name',
      header: 'Medicine',
      sortKey: 'name',
      render: (row) => (
        <div>
          <p className="font-semibold text-secondary">{row.name}</p>
          <p className="text-sm sm:hidden">
            Received {row.received} · Given {row.dispensed}
          </p>
        </div>
      ),
    },
    { key: 'received', header: 'Received', mobileHidden: true, render: (row) => row.received },
    { key: 'dispensed', header: 'Given', mobileHidden: true, render: (row) => row.dispensed },
    {
      key: 'inStock',
      header: 'In stock',
      sortKey: 'inStock',
      render: (row) => (
        <span className={`badge font-semibold ${row.inStock > 0 ? 'badge-success' : 'badge-error'}`}>
          {row.inStock > 0 ? row.inStock : `${row.inStock} · Out of stock`}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button
          variant="outline"
          className="btn-sm"
          onClick={() => setReceiving(row)}
          aria-label={`Receive stock for ${row.name}`}
        >
          <PackagePlus className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Receive</span>
        </Button>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={PackageCheck}
        title="Medicine stock"
        description="Stock received and given for each medicine. Giving a medicine is never blocked; a medicine marked out of stock needs a new receipt."
      />

      <Card>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Search"
            type="search"
            leading={<Search className="size-4" />}
            placeholder="Medicine name"
            value={searchText}
            onChange={(event) => {
              setSearchText(event.target.value)
              setPage(1)
            }}
            hint={searchText.trim() !== search ? 'Searching…' : undefined}
          />
          <SelectField label="Stock" placeholder="All" options={STATUS_FILTER} value={status} onChange={handleStatus} />
        </div>
      </Card>

      <DataTable
        columns={columns}
        rows={items}
        rowKey={(row) => row.medicineId}
        status={queryStatus}
        errorMessage={error?.message}
        onRetry={reload}
        emptyTitle={filtered ? 'No medicines match your search' : 'No medicines yet'}
        emptyDescription={
          filtered ? 'Try a different search or clear the filter.' : 'Add medicines in Setup to track their stock.'
        }
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
      />

      {meta && meta.total > 0 && <Pagination meta={meta} disabled={queryStatus === 'loading'} onPageChange={setPage} />}

      {receiving && (
        <ReceiveStockModal
          medicine={receiving}
          onClose={() => setReceiving(null)}
          onSaved={(stock) => {
            setReceiving(null)
            toast.success(`Stock updated: ${stock.name} now has ${stock.inStock} in stock`)
            reload()
          }}
        />
      )}
    </div>
  )
}
