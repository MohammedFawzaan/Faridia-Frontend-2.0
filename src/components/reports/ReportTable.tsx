import type { ReactNode } from 'react'

export interface TableColumn<T> {
  header: string
  render: (row: T) => ReactNode
  right?: boolean
}

interface ReportTableProps<T> {
  columns: TableColumn<T>[]
  rows: T[]
  rowKey: (row: T, index: number) => string | number
}

export function ReportTable<T>({ columns, rows, rowKey }: ReportTableProps<T>) {
  return (
    <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100 print:overflow-visible print:rounded-none print:border-0">
      <table className="table table-xs print:text-[10px]">
        <thead className="bg-primary/10 text-secondary">
          <tr>
            <th className="w-10">#</th>
            {columns.map((column) => (
              <th key={column.header} className={column.right ? 'text-right' : undefined}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={rowKey(row, index)}>
              <td>{index + 1}</td>
              {columns.map((column) => (
                <td key={column.header} className={column.right ? 'text-right' : undefined}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
