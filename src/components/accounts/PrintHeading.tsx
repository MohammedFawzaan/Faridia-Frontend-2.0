import { Logo } from '@/components/brand/Logo'

interface PrintHeadingProps {
  title: string
  period: string
}

export function PrintHeading({ title, period }: PrintHeadingProps) {
  return (
    <div className="hidden items-center justify-between gap-3 border-b-2 border-secondary pb-3 print:flex">
      <div className="flex items-center gap-3">
        <Logo />
        <p className="font-heading text-xl font-semibold text-secondary">Faridia Hospital</p>
      </div>
      <div className="text-right">
        <p className="text-xl font-semibold text-secondary">{title}</p>
        <p className="text-sm">{period}</p>
      </div>
    </div>
  )
}
