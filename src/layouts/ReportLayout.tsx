import { Outlet } from 'react-router-dom'

export function ReportLayout() {
  return (
    <main className="min-h-screen bg-white px-4 py-3 text-black print:p-0">
      <Outlet />
    </main>
  )
}
