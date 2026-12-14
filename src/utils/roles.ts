import type { UserRole } from '@/types/auth'

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin',
  superadmin: 'Super admin',
  receptionist: 'Receptionist',
  doctor: 'Doctor',
  nurse: 'Nurse',
  accounts: 'Accounts',
  cashier: 'Cashier',
  pharmacist: 'Pharmacist',
  dietician: 'Dietician',
  'all-doctor': 'All doctors',
  lab: 'Lab',
  labadmin: 'Lab admin',
  labray: 'Lab (X-ray)',
  'lab-receptionist': 'Lab receptionist',
  screening: 'Screening',
}

export const MANAGE_USERS_ROLES: UserRole[] = ['admin', 'superadmin']
export const SETUP_ROLES: UserRole[] = MANAGE_USERS_ROLES
export const PATIENT_ROLES: UserRole[] = ['receptionist', 'admin', 'superadmin']
export const OPD_DESK_ROLES: UserRole[] = PATIENT_ROLES
export const ADMISSION_ROLES: UserRole[] = ['receptionist', 'admin', 'superadmin']
export const IPD_VIEW_ROLES: UserRole[] = [
  'receptionist',
  'nurse',
  'doctor',
  'all-doctor',
  'pharmacist',
  'dietician',
  'accounts',
  'cashier',
  'admin',
  'superadmin',
]
export const DIAGNOSIS_ROLES: UserRole[] = ['receptionist', 'admin', 'superadmin']
export const TRANSFER_ROLES: UserRole[] = ['receptionist', 'admin', 'superadmin']
export const DISCHARGE_REQUEST_ROLES: UserRole[] = ['nurse', 'admin', 'superadmin']
export const DISCHARGE_ROLES: UserRole[] = ['receptionist', 'admin', 'superadmin']
export const CHARGE_ROLES: UserRole[] = ['receptionist', 'nurse', 'admin', 'superadmin']
export const PHARMACY_CHARGE_ROLES: UserRole[] = ['pharmacist', 'receptionist', 'admin', 'superadmin']
export const CHARGE_CANCEL_ROLES: UserRole[] = ['receptionist', 'accounts', 'admin', 'superadmin']
export const PAYMENT_ROLES: UserRole[] = ['receptionist', 'admin', 'superadmin']
export const DISCOUNT_ROLES: UserRole[] = ['receptionist', 'accounts', 'admin', 'superadmin']
export const ACTIVITY_ROLES: UserRole[] = ['nurse', 'admin', 'superadmin']
export const DOCTOR_NOTE_ROLES: UserRole[] = ['doctor', 'all-doctor', 'admin', 'superadmin']
export const RECORD_NOTE_ROLES: UserRole[] = ['receptionist', 'nurse', 'doctor', 'all-doctor', 'admin', 'superadmin']
export const MEDICINE_ASSIGN_ROLES: UserRole[] = ['nurse', 'admin', 'superadmin']
export const MEDICINE_DISPATCH_ROLES: UserRole[] = ['pharmacist', 'nurse', 'admin', 'superadmin']
export const DIET_ROLES: UserRole[] = ['dietician', 'admin', 'superadmin']
export const CONSULT_ROLES: UserRole[] = ['doctor', 'all-doctor']
export const QUEUE_READ_ROLES: UserRole[] = [...OPD_DESK_ROLES, ...CONSULT_ROLES, 'screening']
export const QUEUE_STATUS_ROLES: UserRole[] = [...OPD_DESK_ROLES, ...CONSULT_ROLES]
export const PRESCRIPTION_READ_ROLES: UserRole[] = [...OPD_DESK_ROLES, ...CONSULT_ROLES]
export const STOCK_ROLES: UserRole[] = ['pharmacist', 'admin', 'superadmin']
export const ACCOUNTS_ROLES: UserRole[] = ['accounts', 'admin', 'superadmin']
export const OWN_COLLECTION_ROLES: UserRole[] = [
  'receptionist',
  'cashier',
  'pharmacist',
  'accounts',
  'admin',
  'superadmin',
]
export const SCREENING_ROLES: UserRole[] = ['screening', 'admin', 'superadmin']
export const OT_ROLES: UserRole[] = ['nurse', 'admin', 'superadmin']
export const REPORT_ROLES: UserRole[] = ['receptionist', 'admin', 'superadmin']
export const OPD_DISPENSE_ROLES: UserRole[] = ['pharmacist', 'admin', 'superadmin']
