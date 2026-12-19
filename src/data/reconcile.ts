// Static demo data for the Reconcile details screen. Fictional values only.

export const documentSummary = {
  invoiceNumber: 'INV-2026-3512',
  vendorName: 'Northwind Engineering Pte Ltd',
  invoiceDate: '2026-02-27',
  poNumber: 'PO-2026-0634',
  doNumber: 'DO-2026-0418',
  currency: 'SGD',
}

export type CheckTab = 'header' | 'po' | 'do'

export const checkTabs: { id: CheckTab; label: string }[] = [
  { id: 'header', label: 'Header check' },
  { id: 'po', label: 'Invoice ⇄ PO line item check' },
  { id: 'do', label: 'Invoice ⇄ DO check' },
]

export interface LineItem {
  id: string
  itemCode: string
  description: string
  uom: string
  invoice: { qty: number; unitPrice: number }
  po: { qty: number; unitPrice: number }
  /** null = no matching delivery order line */
  do: { qty: number } | null
}

export const lineItems: LineItem[] = [
  { id: 'l1', itemCode: 'TPE-PTF-12', description: 'PTFE thread tape 12 mm', uom: 'Roll', invoice: { qty: 400, unitPrice: 1.2 }, po: { qty: 400, unitPrice: 1.2 }, do: null },
  { id: 'l2', itemCode: 'HB-M12-50Z', description: 'Hex bolt M12×50, zinc', uom: 'Pcs', invoice: { qty: 1200, unitPrice: 0.45 }, po: { qty: 1200, unitPrice: 0.45 }, do: { qty: 1200 } },
  { id: 'l3', itemCode: 'MCB-32A-3P', description: 'Circuit breaker 32 A, 3-pole', uom: 'Pcs', invoice: { qty: 60, unitPrice: 24.0 }, po: { qty: 50, unitPrice: 24.0 }, do: { qty: 60 } },
  { id: 'l4', itemCode: 'GSK-DN50', description: 'Flange gasket DN50', uom: 'Pcs', invoice: { qty: 250, unitPrice: 2.12 }, po: { qty: 250, unitPrice: 2.1 }, do: { qty: 250 } },
  { id: 'l5', itemCode: 'VLV-BV-25', description: 'Ball valve 25 mm, brass', uom: 'Pcs', invoice: { qty: 40, unitPrice: 38.5 }, po: { qty: 40, unitPrice: 36.0 }, do: { qty: 40 } },
  { id: 'l6', itemCode: 'CBL-TR-4', description: 'Cable tray 4 m, galvanised', uom: 'Length', invoice: { qty: 120, unitPrice: 18.75 }, po: { qty: 120, unitPrice: 18.75 }, do: { qty: 118 } },
  { id: 'l7', itemCode: 'SEAL-PTFE-1L', description: 'PTFE sealant 1 L', uom: 'Can', invoice: { qty: 24, unitPrice: 15.0 }, po: { qty: 24, unitPrice: 15.0 }, do: { qty: 24 } },
  { id: 'l8', itemCode: 'PIPE-SS-2', description: 'Stainless pipe 2 in, 6 m', uom: 'Length', invoice: { qty: 80, unitPrice: 42.3 }, po: { qty: 80, unitPrice: 42.0 }, do: { qty: 80 } },
]

export interface HeaderField {
  id: string
  label: string
  invoice: string
  po: string
  do: string
}

export const headerFields: HeaderField[] = [
  { id: 'vendor', label: 'Vendor name', invoice: 'Northwind Engineering Pte Ltd', po: 'Northwind Engineering Pte Ltd', do: 'Northwind Eng.' },
  { id: 'date', label: 'Document date', invoice: '2026-02-27', po: '2026-02-10', do: '2026-02-24' },
  { id: 'currency', label: 'Currency', invoice: 'SGD', po: 'SGD', do: '—' },
  { id: 'terms', label: 'Payment terms', invoice: 'Net 30', po: 'Net 45', do: '—' },
  { id: 'tax', label: 'Tax code', invoice: 'SR 9%', po: 'SR 9%', do: '—' },
  { id: 'ship', label: 'Ship-to', invoice: 'Tuas Plant, Bay 3', po: 'Tuas Plant, Bay 3', do: 'Tuas Plant, Bay 3' },
]

/** Which cell an exception points at. Line-item fields refer to a LineItem id. */
export type ExceptionField = 'poQty' | 'poPrice' | 'doQty' | 'doLine' | 'uom' | 'description' | 'itemCode' | 'header'

export const forceReasons = ['Partial delivery', 'Name spelled differently', 'Approved price change'] as const
export type ForceReason = (typeof forceReasons)[number]

export interface Resolution {
  method: 'Resolved' | 'Forced' | 'Auto-accepted'
  /** set when method is 'Auto-accepted' */
  ruleId?: number
  by: string
  at: string
  reason?: ForceReason
  comment?: string
}

export interface ReconException {
  id: string
  tab: CheckTab
  /** LineItem id, or HeaderField id for header exceptions */
  targetId: string
  field: ExceptionField
  severity: 'critical' | 'warning'
  title: string
  /** **text** is rendered bold */
  message: string
  resolution?: Resolution
}

export const exceptions: ReconException[] = [
  // ---- open (6) ----
  { id: 'e1', tab: 'do', targetId: 'l1', field: 'doLine', severity: 'critical', title: 'Missing delivery line', message: 'Delivery Order · Qty Delivered is **Not Found** for TPE-PTF-12' },
  { id: 'e2', tab: 'po', targetId: 'l4', field: 'poPrice', severity: 'warning', title: 'Unit price mismatch', message: 'Invoice unit price **2.12** differs from PO price **2.10** for GSK-DN50' },
  { id: 'e3', tab: 'po', targetId: 'l3', field: 'poQty', severity: 'critical', title: 'Over-billed quantity', message: 'Invoiced **60** against PO quantity **50** for MCB-32A-3P' },
  { id: 'e4', tab: 'po', targetId: 'l5', field: 'poPrice', severity: 'critical', title: 'Unit price mismatch', message: 'Invoice unit price **38.50** differs from PO price **36.00** for VLV-BV-25' },
  { id: 'e5', tab: 'po', targetId: 'l8', field: 'poPrice', severity: 'warning', title: 'Unit price mismatch', message: 'Invoice unit price **42.30** differs from PO price **42.00** for PIPE-SS-2' },
  { id: 'e6', tab: 'header', targetId: 'terms', field: 'header', severity: 'warning', title: 'Payment terms differ', message: 'Invoice says **Net 30**, Purchase Order says **Net 45**' },

  // ---- resolved (10) ----
  { id: 'r1', tab: 'do', targetId: 'l6', field: 'doQty', severity: 'warning', title: 'Quantity mismatch', message: 'Invoiced **120** but **118** delivered for CBL-TR-4', resolution: { method: 'Forced', by: 'Alex Morgan', at: '04/12/2026 14:03' } },
  { id: 'r2', tab: 'header', targetId: 'currency', field: 'header', severity: 'warning', title: 'Currency missing', message: 'Delivery Order · Currency is **Not Found**', resolution: { method: 'Resolved', by: 'Priya Nair', at: '04/12/2026 11:20' } },
  { id: 'r3', tab: 'header', targetId: 'vendor', field: 'header', severity: 'warning', title: 'Vendor name variant', message: 'Delivery Order vendor **Northwind Eng.** matched by alias', resolution: { method: 'Resolved', by: 'Priya Nair', at: '04/12/2026 11:22' } },
  { id: 'r4', tab: 'header', targetId: 'date', field: 'header', severity: 'warning', title: 'Date order', message: 'Delivery date is **before** invoice date (expected)', resolution: { method: 'Resolved', by: 'Priya Nair', at: '04/12/2026 11:24' } },
  { id: 'r5', tab: 'po', targetId: 'l7', field: 'uom', severity: 'warning', title: 'UOM mismatch', message: 'Invoice UOM **Can** vs PO UOM **L** for SEAL-PTFE-1L', resolution: { method: 'Forced', by: 'Alex Morgan', at: '04/12/2026 13:41' } },
  { id: 'r6', tab: 'po', targetId: 'l4', field: 'description', severity: 'warning', title: 'Description differs', message: 'Description wording differs for GSK-DN50', resolution: { method: 'Resolved', by: 'Alex Morgan', at: '04/12/2026 13:45' } },
  { id: 'r7', tab: 'po', targetId: 'l5', field: 'itemCode', severity: 'warning', title: 'Item code alias', message: 'PO uses code **BV25-BR** for VLV-BV-25', resolution: { method: 'Resolved', by: 'Alex Morgan', at: '04/12/2026 13:47' } },
  { id: 'r8', tab: 'do', targetId: 'l8', field: 'uom', severity: 'warning', title: 'UOM mismatch', message: 'Delivery Order UOM **m** vs invoice **Length** for PIPE-SS-2', resolution: { method: 'Resolved', by: 'Priya Nair', at: '04/12/2026 12:05' } },
  { id: 'r9', tab: 'header', targetId: 'tax', field: 'header', severity: 'warning', title: 'Tax code missing', message: 'Delivery Order · Tax code is **Not Found**', resolution: { method: 'Resolved', by: 'Priya Nair', at: '04/12/2026 11:30' } },
  { id: 'r10', tab: 'do', targetId: 'l2', field: 'description', severity: 'warning', title: 'Description differs', message: 'Delivery Order description shortened for HB-M12-50Z', resolution: { method: 'Resolved', by: 'Priya Nair', at: '04/12/2026 12:10' } },
]
