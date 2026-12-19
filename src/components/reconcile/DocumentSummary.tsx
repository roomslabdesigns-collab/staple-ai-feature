import { ChevronUp } from 'lucide-react'
import { useState } from 'react'
import { documentSummary as s } from '../../data/reconcile'
import { Card } from '../ui'

function Field({ label, value, tag }: { label: string; value: string; tag?: string }) {
  return (
    <div className="shrink-0">
      <div className="flex items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold text-slate-800">
        {label}
        {tag && <span className="rounded bg-slate-100 px-1.5 py-px text-[10px] font-medium text-slate-500">{tag}</span>}
      </div>
      <div className="mt-0.5 whitespace-nowrap text-[12px] text-slate-600">{value}</div>
    </div>
  )
}

export function DocumentSummary() {
  const [open, setOpen] = useState(true)
  return (
    <Card className="px-4 py-2.5">
      <div className="flex items-center justify-between">
        <h2 className="text-[12px] font-medium text-slate-500">Document Summary</h2>
        <button
          aria-label={open ? 'Collapse summary' : 'Expand summary'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="grid size-6 place-items-center rounded text-slate-400 hover:bg-slate-100"
        >
          <ChevronUp className={`size-4 transition-transform ${open ? '' : 'rotate-180'}`} />
        </button>
      </div>
      {open && (
        <div className="mt-1 flex flex-wrap justify-between gap-x-6 gap-y-2">
          <Field label="Invoice Number" value={s.invoiceNumber} />
          <Field label="Vendor Name" value={s.vendorName} />
          <Field label="Invoice Date" value={s.invoiceDate} />
          <Field label="PO Number" value={s.poNumber} tag="Purchase Order" />
          <Field label="DO Number" value={s.doNumber} tag="Delivery Order" />
        </div>
      )}
    </Card>
  )
}
