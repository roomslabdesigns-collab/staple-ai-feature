// Hard-coded shell data. No backend; everything the UI shows lives in /src/data.

export type NavId =
  | 'search'
  | 'dashboard'
  | 'documents'
  | 'queues'
  | 'models'
  | 'reconciliation'
  | 'masterData'
  | 'labels'
  | 'reports'
  | 'audit'

export interface NavItem {
  id: NavId
  label: string
}

export const navItems: NavItem[] = [
  { id: 'search', label: 'Search' },
  { id: 'dashboard', label: 'Business dashboard' },
  { id: 'documents', label: 'Documents' },
  { id: 'queues', label: 'Queues' },
  { id: 'models', label: 'Models' },
  { id: 'reconciliation', label: 'Reconciliation' },
  { id: 'masterData', label: 'Master data' },
  { id: 'labels', label: 'Labels' },
  { id: 'reports', label: 'Reports' },
  { id: 'audit', label: 'Audit log' },
]

export const activeNav: NavId = 'reconciliation'

export const breadcrumb = ['Reconciliation', 'Reconcile details']

export const currentUser = { name: 'Thamada Ashish', shortName: 'Thamada', initials: 'TA' }

export type ChipTone = 'danger' | 'warning' | 'success' | 'neutral' | 'brand'

export interface DocumentHeader {
  fileName: string
  status: { label: string; tone: ChipTone }
  anchor: string
  lastSync: string
  exceptions: number
}

export const documentHeader: DocumentHeader = {
  fileName: 'S12_INV-2026-3512.pdf',
  status: { label: 'Not Reconciled', tone: 'danger' },
  anchor: 'Invoice',
  lastSync: '7 days ago',
  exceptions: 6,
}

export const footerLabel = 'Concept by Thamada Ashish · not affiliated with Staple AI'
