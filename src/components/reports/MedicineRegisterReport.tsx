import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ResourceView } from '@/components/ui/ResourceView'
import { useResource } from '@/hooks/useResource'
import { medicinesService } from '@/services/medicinesService'
import { reportsService } from '@/services/reportsService'
import { formatSheetKey, todayKey } from '@/utils/date'
import { FilterBar, FilterInput } from './ReportFilters'
import { EmptyRow, ReportSheet } from './ReportSheet'

const FIXED_HEADERS = ['Date', 'OPD No', 'IPD No', 'UHID', 'Patient']

const vertical = { writingMode: 'vertical-rl', transform: 'rotate(180deg)', height: 220 } as const

const fetchMedicines = () => medicinesService.list()

const fetchRegister = (key: string) => {
  const [date, names] = key.split('|')
  return reportsService.medicine({ date, medicine: names ? names.split('\u0000') : undefined })
}

export function MedicineRegisterReport() {
  const [params, setParams] = useSearchParams()
  const [filterText, setFilterText] = useState('')
  const date = params.get('date') ?? todayKey()
  const selectedKey = params.getAll('medicine').join('\u0000')
  const selected = selectedKey ? selectedKey.split('\u0000') : []
  const catalog = useResource(fetchMedicines, undefined)
  const { data, status, error, reload } = useResource(fetchRegister, `${date}|${selectedKey}`)

  const update = (changes: { date?: string; medicine?: string[] }) => {
    const next = new URLSearchParams(params)
    if (changes.date !== undefined) next.set('date', changes.date)
    if (changes.medicine) {
      next.delete('medicine')
      changes.medicine.forEach((name) => next.append('medicine', name))
    }
    setParams(next, { replace: true })
  }

  const toggle = (name: string) =>
    update({ medicine: selected.includes(name) ? selected.filter((item) => item !== name) : [...selected, name] })

  const visible = (catalog.data ?? []).filter((medicine) =>
    medicine.name.toLowerCase().includes(filterText.trim().toLowerCase()),
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="no-print flex flex-col gap-3">
        <FilterBar>
          <FilterInput
            label="Day"
            type="date"
            value={date}
            onChange={(event) => event.target.value && update({ date: event.target.value })}
          />
        </FilterBar>
        <details className="border border-gray-500 bg-white p-3">
          <summary className="cursor-pointer font-semibold text-black">
            Medicines shown: {selected.length === 0 ? 'all' : selected.length}
          </summary>
          <div className="mt-3 flex flex-col gap-3">
            <div className="flex flex-wrap items-end gap-3">
              <FilterInput
                label="Find a medicine"
                type="search"
                value={filterText}
                onChange={(event) => setFilterText(event.target.value)}
              />
              {selected.length > 0 && (
                <button type="button" className="btn btn-sm btn-outline" onClick={() => update({ medicine: [] })}>
                  Show all
                </button>
              )}
            </div>
            <div className="grid max-h-60 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((medicine) => (
                <label key={medicine.id} className="flex items-center gap-2 text-sm text-black">
                  <input
                    type="checkbox"
                    className="size-4 accent-black"
                    checked={selected.includes(medicine.name)}
                    onChange={() => toggle(medicine.name)}
                  />
                  {medicine.name}
                </label>
              ))}
            </div>
          </div>
        </details>
      </div>
      <ResourceView status={status} error={error} onRetry={reload} loadingMessage="Loading the report…">
        {data && (
          <ReportSheet
            title="MEDICINE REGISTER"
            columnCount={FIXED_HEADERS.length + data.medicines.length}
            notes={<h4>{formatSheetKey(data.date)}</h4>}
            head={
              <>
                <tr>
                  {FIXED_HEADERS.map((header) => (
                    <th key={header}>{header}</th>
                  ))}
                  {data.medicines.map((medicine) => (
                    <th key={medicine.id}>
                      <div style={vertical} className="mx-auto">
                        {medicine.name}
                      </div>
                    </th>
                  ))}
                </tr>
                <tr>
                  <th colSpan={FIXED_HEADERS.length}>Opening Stock:</th>
                  {data.medicines.map((medicine) => (
                    <th key={medicine.id}>{medicine.opening}</th>
                  ))}
                </tr>
                <tr>
                  <th colSpan={FIXED_HEADERS.length}>Today Added Stock:</th>
                  {data.medicines.map((medicine) => (
                    <th key={medicine.id}>{medicine.added}</th>
                  ))}
                </tr>
              </>
            }
          >
            {data.rows.length === 0 && <EmptyRow columnCount={FIXED_HEADERS.length + data.medicines.length} />}
            {data.rows.map((row, index) => (
              <tr key={index}>
                <td>{formatSheetKey(date)}</td>
                <td>{row.opdNumber ?? ''}</td>
                <td>{row.ipdNumber ?? ''}</td>
                <td>{row.patientId}</td>
                <td>{row.name}</td>
                {data.medicines.map((medicine) => (
                  <td key={medicine.id} className="text-center font-bold">
                    {row.given[medicine.name] ?? ''}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th colSpan={FIXED_HEADERS.length}>Today Dispatch Stock:</th>
              {data.medicines.map((medicine) => (
                <th key={medicine.id}>{medicine.dispatched}</th>
              ))}
            </tr>
            <tr>
              <th colSpan={FIXED_HEADERS.length}>Available Stock:</th>
              {data.medicines.map((medicine) => (
                <th key={medicine.id}>{medicine.available}</th>
              ))}
            </tr>
          </ReportSheet>
        )}
      </ResourceView>
    </div>
  )
}
