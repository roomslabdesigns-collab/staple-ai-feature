// Static demo history: past force-accepts for this supplier. Fictional values only.

export interface ForceAcceptRecord {
  date: string
  invoice: string
  itemCode: string
  /** price difference vs PO, in percent */
  diffPct: number
  by: string
}

export interface ForceAcceptPattern {
  supplier: string
  pattern: string
  period: string
  records: ForceAcceptRecord[]
}

export const supplierHistory: ForceAcceptPattern = {
  supplier: 'Northwind Engineering Pte Ltd',
  pattern: 'Approved price change under 1%',
  period: 'this month',
  records: [
    { date: '2026-12-18', invoice: 'INV-2026-3498', itemCode: 'HB-M12-50Z', diffPct: 0.6, by: 'Alex Morgan' },
    { date: '2026-12-17', invoice: 'INV-2026-3487', itemCode: 'GSK-DN50', diffPct: 0.9, by: 'Priya Nair' },
    { date: '2026-12-16', invoice: 'INV-2026-3480', itemCode: 'VLV-BV-25', diffPct: 0.4, by: 'Alex Morgan' },
    { date: '2026-12-15', invoice: 'INV-2026-3466', itemCode: 'CBL-TR-4', diffPct: 0.8, by: 'Priya Nair' },
    { date: '2026-12-12', invoice: 'INV-2026-3451', itemCode: 'MCB-32A-3P', diffPct: 0.5, by: 'Alex Morgan' },
    { date: '2026-12-11', invoice: 'INV-2026-3442', itemCode: 'PIPE-SS-2', diffPct: 0.7, by: 'Priya Nair' },
    { date: '2026-12-10', invoice: 'INV-2026-3430', itemCode: 'SEAL-PTFE-1L', diffPct: 0.3, by: 'Alex Morgan' },
    { date: '2026-12-09', invoice: 'INV-2026-3424', itemCode: 'HB-M12-50Z', diffPct: 0.6, by: 'Priya Nair' },
    { date: '2026-12-08', invoice: 'INV-2026-3415', itemCode: 'TPE-PTF-12', diffPct: 0.9, by: 'Alex Morgan' },
    { date: '2026-12-05', invoice: 'INV-2026-3402', itemCode: 'GSK-DN50', diffPct: 0.2, by: 'Priya Nair' },
    { date: '2026-12-04', invoice: 'INV-2026-3391', itemCode: 'VLV-BV-25', diffPct: 0.8, by: 'Alex Morgan' },
    { date: '2026-12-03', invoice: 'INV-2026-3385', itemCode: 'CBL-TR-4', diffPct: 0.5, by: 'Priya Nair' },
    { date: '2026-12-02', invoice: 'INV-2026-3377', itemCode: 'MCB-32A-3P', diffPct: 0.7, by: 'Alex Morgan' },
  ],
}
