// Static demo audit trail for this document set. Fictional values only.

export interface AuditEntry {
  id: string
  /** Shown as "<action> by <by> · <date>" */
  action: string
  by: string
  date: string // e.g. 19 Dec 2026
  time: string // e.g. 14:03
  detail?: string
}

/** Oldest first; the panel shows newest first. */
export const auditSeed: AuditEntry[] = [
  { id: 'a1', action: 'Invoice received by email', by: 'System', date: '3 Dec 2026', time: '09:14', detail: 'S12_INV-2026-3512.pdf' },
  { id: 'a2', action: 'Linked to PO-2026-0634 and DO-2026-0418', by: 'System', date: '3 Dec 2026', time: '09:15' },
  { id: 'a3', action: '16 exceptions found', by: 'System', date: '3 Dec 2026', time: '09:15' },
  { id: 'a4', action: '5 header and delivery exceptions resolved', by: 'Priya Nair', date: '4 Dec 2026', time: '12:10' },
  { id: 'a5', action: '3 line item exceptions resolved', by: 'Alex Morgan', date: '4 Dec 2026', time: '13:47' },
  { id: 'a6', action: 'CBL-TR-4 quantity force accepted', by: 'Alex Morgan', date: '4 Dec 2026', time: '14:03', detail: 'Partial delivery' },
]
