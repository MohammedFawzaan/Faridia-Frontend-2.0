import {
  BedDouble,
  Scissors,
  Pill,
  ReceiptText,
  SlidersHorizontal,
  Syringe,
  Tags,
  Thermometer,
  Wallet,
  Wind,
  type LucideIcon,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { ChargeCategoriesPanel } from '@/components/setup/ChargeCategoriesPanel'
import { ChargeItemsPanel } from '@/components/setup/ChargeItemsPanel'
import { MedicinesPanel } from '@/components/setup/MedicinesPanel'
import { OxygenRatesPanel } from '@/components/setup/OxygenRatesPanel'
import { PaymentMethodsPanel } from '@/components/setup/PaymentMethodsPanel'
import { ProceduresPanel } from '@/components/setup/ProceduresPanel'
import { OtRoomsPanel } from '@/components/setup/OtRoomsPanel'
import { SymptomsPanel } from '@/components/setup/SymptomsPanel'
import { WardsBedsPanel } from '@/components/setup/WardsBedsPanel'
import { PageHeader } from '@/components/ui/PageHeader'
import { Tabs } from '@/components/ui/Tabs'

interface Section {
  value: string
  label: string
  icon: LucideIcon
  Panel: ComponentType
}

const SECTIONS: Section[] = [
  { value: 'wards-beds', label: 'Wards & beds', icon: BedDouble, Panel: WardsBedsPanel },
  { value: 'procedures', label: 'Procedures', icon: Syringe, Panel: ProceduresPanel },
  { value: 'oxygen-rates', label: 'Oxygen', icon: Wind, Panel: OxygenRatesPanel },
  { value: 'charge-items', label: 'Charge items', icon: ReceiptText, Panel: ChargeItemsPanel },
  { value: 'charge-categories', label: 'Charge categories', icon: Tags, Panel: ChargeCategoriesPanel },
  { value: 'symptoms', label: 'Symptoms', icon: Thermometer, Panel: SymptomsPanel },
  { value: 'ot-rooms', label: 'OT rooms', icon: Scissors, Panel: OtRoomsPanel },
  { value: 'medicines', label: 'Medicines', icon: Pill, Panel: MedicinesPanel },
  { value: 'payment-methods', label: 'Payment methods', icon: Wallet, Panel: PaymentMethodsPanel },
]

export default function SetupPage() {
  const { section } = useParams()
  const navigate = useNavigate()
  const active = SECTIONS.find((item) => item.value === section)

  if (!active) return <Navigate to={`/setup/${SECTIONS[0].value}`} replace />

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SlidersHorizontal}
        title="Setup"
        description="The lists the rest of the hospital picks from: beds, charges, procedures and more."
      />
      <div className="overflow-x-auto pb-1">
        <Tabs
          tabs={SECTIONS.map(({ value, label, icon }) => ({ value, label, icon }))}
          active={active.value}
          onChange={(value) => navigate(`/setup/${value}`)}
        />
      </div>
      <active.Panel key={active.value} />
    </div>
  )
}
