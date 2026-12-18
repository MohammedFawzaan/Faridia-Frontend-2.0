import type { ReactNode } from 'react'

const RECOGNITION = {
  national: 'Recognised by National Commission for Indian System of Medicine',
  central: 'Recognised by Central Council of Indian Medicine',
}

interface ReportSheetProps {
  title?: string
  recognition?: keyof typeof RECOGNITION
  notes?: ReactNode
  columnCount: number
  centered?: boolean
  head: ReactNode
  children: ReactNode
}

export function ReportSheet({
  title,
  recognition = 'national',
  notes,
  columnCount,
  centered,
  head,
  children,
}: ReportSheetProps) {
  return (
    <div className="overflow-x-auto bg-white print:overflow-visible">
      <table
        className={`w-full border-collapse font-serif text-base text-black [&_td]:border [&_td]:border-[#adadad] [&_td]:px-1 [&_td]:py-px [&_th]:border [&_th]:border-[#adadad] [&_th]:px-1 [&_th]:py-px ${centered ? '[&_td]:text-center' : ''}`}
      >
        <thead>
          <tr>
            <td colSpan={columnCount}>
              <div className="text-center [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:text-[1.17em] [&_h3]:font-bold [&_h4]:font-bold">
                {title && <h3>{title}</h3>}
                <h2>FARIDIA HOSPITAL</h2>
                <h3>SALFIA UNANI MEDICAL COLLEGE LAHERIASARAI DARBHANGA</h3>
                <h3>{RECOGNITION[recognition]}</h3>
                <h4>Ministry of AYUSH Govt of India New Delhi</h4>
                {notes}
              </div>
            </td>
          </tr>
          {head}
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function SheetHeadRow({ headers }: { headers: string[] }) {
  return (
    <tr>
      {headers.map((header, index) => (
        <th key={`${header}-${index}`}>{header}</th>
      ))}
    </tr>
  )
}

export function EmptyRow({ columnCount }: { columnCount: number }) {
  return (
    <tr>
      <td colSpan={columnCount} className="!py-4 text-center">
        No records match this selection.
      </td>
    </tr>
  )
}
