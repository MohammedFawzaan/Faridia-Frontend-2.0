import {
  BarChart3,
  BedDouble,
  ClipboardCheck,
  HandCoins,
  Landmark,
  ListOrdered,
  PackageCheck,
  Pill,
  Siren,
  Salad,
  SlidersHorizontal,
  Stethoscope,
  UserCog,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import type { UserRole } from '@/types/auth'
import {
  ACCOUNTS_ROLES,
  DIET_ROLES,
  IPD_VIEW_ROLES,
  OPD_DISPENSE_ROLES,
  MANAGE_USERS_ROLES,
  OWN_COLLECTION_ROLES,
  PATIENT_ROLES,
  QUEUE_READ_ROLES,
  REPORT_ROLES,
  SCREENING_ROLES,
  SETUP_ROLES,
  STOCK_ROLES,
} from './roles'

export interface NavItem {
  label: string
  to: string
  description: string
  icon: LucideIcon
  roles: UserRole[]
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Patients',
    to: '/patients',
    description: 'Find, register and update patients, and register their visits.',
    icon: UsersRound,
    roles: PATIENT_ROLES,
  },
  {
    label: 'Queue',
    to: '/queue',
    description: 'See who is waiting today and keep the OPD queue moving.',
    icon: ListOrdered,
    roles: QUEUE_READ_ROLES,
  },
  {
    label: 'Screening',
    to: '/screening',
    description: 'Record vitals and the MIZAJ assessment before the doctor.',
    icon: ClipboardCheck,
    roles: SCREENING_ROLES,
  },
  {
    label: 'IPD',
    to: '/ipd',
    description: 'Admitted patients: care, bills and discharge.',
    icon: BedDouble,
    roles: IPD_VIEW_ROLES,
  },
  {
    label: 'Emergency',
    to: '/emergency',
    description: 'Emergency visits: charges, bill, release or admission.',
    icon: Siren,
    roles: IPD_VIEW_ROLES,
  },
  {
    label: 'Diet',
    to: '/diet',
    description: 'Set the daily diet of the patients in the wards.',
    icon: Salad,
    roles: DIET_ROLES,
  },
  {
    label: 'OPD pharmacy',
    to: '/opd-pharmacy',
    description: 'Give the free medicines prescribed in OPD.',
    icon: Pill,
    roles: OPD_DISPENSE_ROLES,
  },
  {
    label: 'Stock',
    to: '/stock',
    description: 'Receive medicines and see what is left in stock.',
    icon: PackageCheck,
    roles: STOCK_ROLES,
  },
  {
    label: 'Accounts',
    to: '/accounts',
    description: 'Collections, refunds and discounts, and what each staff member collected.',
    icon: Landmark,
    roles: ACCOUNTS_ROLES,
  },
  {
    label: 'My collection',
    to: '/my-collection',
    description: 'What you collected today, patient by patient.',
    icon: HandCoins,
    roles: OWN_COLLECTION_ROLES,
  },
  {
    label: 'Reports',
    to: '/reports',
    description: 'Registers and counts: OPD, IPD, emergency, bed occupancy and more.',
    icon: BarChart3,
    roles: REPORT_ROLES,
  },
  {
    label: 'Doctors',
    to: '/doctors',
    description: 'Add and edit the doctors patients are registered with.',
    icon: Stethoscope,
    roles: MANAGE_USERS_ROLES,
  },
  {
    label: 'Setup',
    to: '/setup',
    description: 'Keep beds, charges, procedures, medicines and other lists up to date.',
    icon: SlidersHorizontal,
    roles: SETUP_ROLES,
  },
  {
    label: 'Users',
    to: '/users',
    description: 'Manage staff accounts, roles and passwords.',
    icon: UserCog,
    roles: MANAGE_USERS_ROLES,
  },
]

export const navItemsFor = (role: UserRole) => NAV_ITEMS.filter((item) => item.roles.includes(role))
