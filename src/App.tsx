import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { FullPageLoader } from '@/components/ui/Loaders'
import { AppLayout } from '@/layouts/AppLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { PrintLayout } from '@/layouts/PrintLayout'
import { RootLayout } from '@/layouts/RootLayout'
import RouteErrorPage from '@/pages/RouteErrorPage'
import { PublicOnly, RequireAuth, RequirePasswordSet, RequireRole } from '@/routes/guards'
import {
  ADMISSION_ROLES,
  CONSULT_ROLES,
  DIET_ROLES,
  IPD_VIEW_ROLES,
  MANAGE_USERS_ROLES,
  OPD_DESK_ROLES,
  PATIENT_ROLES,
  PRESCRIPTION_READ_ROLES,
  QUEUE_READ_ROLES,
  SETUP_ROLES,
} from '@/utils/roles'

const LoginPage = lazy(() => import('@/pages/LoginPage'))
const ChangePasswordPage = lazy(() => import('@/pages/ChangePasswordPage'))
const HomePage = lazy(() => import('@/pages/HomePage'))
const ForbiddenPage = lazy(() => import('@/pages/ForbiddenPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
const UsersPage = lazy(() => import('@/pages/UsersPage'))
const PatientsPage = lazy(() => import('@/pages/PatientsPage'))
const PatientViewPage = lazy(() => import('@/pages/PatientViewPage'))
const PatientNewPage = lazy(() => import('@/pages/PatientNewPage'))
const PatientEditPage = lazy(() => import('@/pages/PatientEditPage'))
const DoctorsPage = lazy(() => import('@/pages/DoctorsPage'))
const SetupPage = lazy(() => import('@/pages/SetupPage'))
const QueuePage = lazy(() => import('@/pages/QueuePage'))
const ConsultationPage = lazy(() => import('@/pages/ConsultationPage'))
const AdmissionNewPage = lazy(() => import('@/pages/AdmissionNewPage'))
const AdmissionViewPage = lazy(() => import('@/pages/AdmissionViewPage'))
const IpdListPage = lazy(() => import('@/pages/IpdListPage'))
const DietPage = lazy(() => import('@/pages/DietPage'))
const IpdBillPrintPage = lazy(() => import('@/pages/IpdBillPrintPage'))
const IpdReceiptPrintPage = lazy(() => import('@/pages/IpdReceiptPrintPage'))
const DischargeSlipPage = lazy(() => import('@/pages/DischargeSlipPage'))
const BillPrintPage = lazy(() => import('@/pages/BillPrintPage'))
const PrescriptionPrintPage = lazy(() => import('@/pages/PrescriptionPrintPage'))

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { element: <PublicOnly />, children: [{ path: '/login', element: <LoginPage /> }] },
          { element: <RequireAuth />, children: [{ path: '/change-password', element: <ChangePasswordPage /> }] },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <RequirePasswordSet />,
            children: [
              {
                element: <AppLayout />,
                children: [
                  { path: '/', element: <HomePage /> },
                  { path: '/forbidden', element: <ForbiddenPage /> },
                  {
                    element: <RequireRole roles={MANAGE_USERS_ROLES} />,
                    children: [
                      { path: '/users', element: <UsersPage /> },
                      { path: '/doctors', element: <DoctorsPage /> },
                    ],
                  },
                  {
                    element: <RequireRole roles={SETUP_ROLES} />,
                    children: [
                      { path: '/setup', element: <SetupPage /> },
                      { path: '/setup/:section', element: <SetupPage /> },
                    ],
                  },
                  {
                    element: <RequireRole roles={QUEUE_READ_ROLES} />,
                    children: [{ path: '/queue', element: <QueuePage /> }],
                  },
                  {
                    element: <RequireRole roles={CONSULT_ROLES} />,
                    children: [{ path: '/queue/:queueId/consult', element: <ConsultationPage /> }],
                  },
                  {
                    element: <RequireRole roles={ADMISSION_ROLES} />,
                    children: [{ path: '/queue/:queueId/admit', element: <AdmissionNewPage /> }],
                  },
                  {
                    element: <RequireRole roles={IPD_VIEW_ROLES} />,
                    children: [
                      { path: '/ipd', element: <IpdListPage /> },
                      { path: '/admissions/:admissionId', element: <AdmissionViewPage /> },
                    ],
                  },
                  {
                    element: <RequireRole roles={DIET_ROLES} />,
                    children: [{ path: '/diet', element: <DietPage /> }],
                  },
                  {
                    element: <RequireRole roles={PATIENT_ROLES} />,
                    children: [
                      { path: '/patients', element: <PatientsPage /> },
                      { path: '/patients/:patientId', element: <PatientViewPage /> },
                      { path: '/patients/new', element: <PatientNewPage /> },
                      { path: '/patients/:patientId/edit', element: <PatientEditPage /> },
                    ],
                  },
                ],
              },
              {
                element: <PrintLayout />,
                children: [
                  {
                    element: <RequireRole roles={OPD_DESK_ROLES} />,
                    children: [{ path: '/bills/:billId/print', element: <BillPrintPage /> }],
                  },
                  {
                    element: <RequireRole roles={IPD_VIEW_ROLES} />,
                    children: [
                      { path: '/admissions/:admissionId/bill/print', element: <IpdBillPrintPage /> },
                      { path: '/admissions/:admissionId/discharge-slip', element: <DischargeSlipPage /> },
                      { path: '/ipd-bills/:billId/print', element: <IpdReceiptPrintPage /> },
                    ],
                  },
                  {
                    element: <RequireRole roles={PRESCRIPTION_READ_ROLES} />,
                    children: [{ path: '/prescriptions/:prescriptionId/print', element: <PrescriptionPrintPage /> }],
                  },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <RouterProvider router={router} />
    </Suspense>
  )
}
