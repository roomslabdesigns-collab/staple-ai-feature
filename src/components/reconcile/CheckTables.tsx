import { AlertTriangle } from 'lucide-react'
import type { ReactNode } from 'react'
import { headerFields, lineItems, type CheckTab, type ExceptionField, type ReconException } from '../../data/reconcile'
import { Chip } from '../ui'
import { exceptionFor as excFor, fmtMoney, fmtQty, rowExceptions as rowExcs } from './helpers'
import { useRecon } from './state'

/** Binds the lookup helpers to the live exception list. */
function useLookups() {
  const { exceptions } = useRecon()
  return {
    exceptionFor: (tab: CheckTab, targetId: string, field: ExceptionField) => excFor(exceptions, tab, targetId, field),
    rowExceptions: (tab: CheckTab, targetId: string) => rowExcs(exceptions, tab, targetId),
  }
}

interface TableProps {
  tab: CheckTab
  selectedId: string | null
  onSelect: (exceptionId: string) => void
}

const th = 'px-3 py-1.5 text-left text-[11px] font-medium text-slate-500 whitespace-nowrap'
const td = 'px-3 py-1.5 align-middle whitespace-nowrap'

function GroupHeader({ label, span, tone = 'brand' }: { label: string; span: number; tone?: 'brand' | 'plain' }) {
  return (
    <th colSpan={span} className="px-1.5 pt-1.5 pb-0.5">
      <div
        className={[
          'rounded-md py-1 text-center text-[11px] font-medium',
          tone === 'brand' ? 'bg-brand-50 text-brand-800' : 'text-slate-400',
        ].join(' ')}
      >
        {label}
      </div>
    </th>
  )
}

/** A value cell that turns red when it is the subject of an open exception. */
function CompareCell({ children, exc, dim, align = 'right' }: { children: ReactNode; exc?: ReconException; dim?: boolean; align?: 'left' | 'right' }) {
  const open = exc && !exc.resolution
  const forced = exc?.resolution?.method === 'Forced'
  return (
    <td className={`${td} ${align === 'right' ? 'text-right' : ''}`}>
      <span
        className={[
          'inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 tabular-nums',
          open ? 'bg-red-50 font-semibold text-red-700 ring-1 ring-inset ring-red-300' : dim ? 'text-slate-400' : 'text-slate-700',
        ].join(' ')}
        title={exc?.title}
      >
        {children}
        {forced && <Chip tone="warning">Forced</Chip>}
        {exc?.resolution?.method === 'Auto-accepted' && <Chip tone="brand">Rule #{exc.resolution.ruleId}</Chip>}
      </span>
    </td>
  )
}

function RowStatus({ excs }: { excs: ReconException[] }) {
  if (excs.some((e) => !e.resolution)) return <Chip tone="danger">Not Reconciled</Chip>
  if (excs.some((e) => e.resolution?.method === 'Forced')) return <Chip tone="warning">Forced</Chip>
  if (excs.some((e) => e.resolution?.method === 'Auto-accepted')) return <Chip tone="brand">Auto-accepted</Chip>
  return <Chip tone="success">Reconciled</Chip>
}

export function LineItemsTable({ tab, selectedId, onSelect }: TableProps) {
  const { exceptionFor, rowExceptions } = useLookups()
  const dimPo = tab === 'do'
  const dimDo = tab === 'po'
  return (
    <table className="w-full border-separate border-spacing-0 text-[12px]">
      <thead className="sticky top-0 z-10 bg-white">
        <tr>
          <GroupHeader label="Invoice" span={4} />
          <GroupHeader label="Purchase Order" span={2} tone={dimPo ? 'plain' : 'brand'} />
          <GroupHeader label="Delivery Order" span={1} tone={dimDo ? 'plain' : 'brand'} />
          <th />
        </tr>
        <tr className="[&>th]:border-b [&>th]:border-slate-200">
          <th className={`${th} pl-4`}>Item Code</th>
          <th className={th}>Description</th>
          <th className={`${th} text-right`}>Quantity</th>
          <th className={`${th} text-right`}>Unit Price</th>
          <th className={`${th} text-right`}>Quantity</th>
          <th className={`${th} text-right`}>Unit Price</th>
          <th className={`${th} text-right`}>Qty Delivered</th>
          <th className={th}>Status</th>
        </tr>
      </thead>
      <tbody>
        {lineItems.map((li) => {
          const excs = rowExceptions(tab, li.id)
          const firstOpen = excs.find((e) => !e.resolution)
          const selected = excs.some((e) => e.id === selectedId)
          const poQty = tab === 'po' ? exceptionFor(tab, li.id, 'poQty') : undefined
          const poPrice = tab === 'po' ? exceptionFor(tab, li.id, 'poPrice') : undefined
          const doExc = tab === 'do' ? exceptionFor(tab, li.id, 'doQty') ?? exceptionFor(tab, li.id, 'doLine') : undefined
          return (
            <tr
              key={li.id}
              onClick={() => excs[0] && onSelect((firstOpen ?? excs[0]).id)}
              className={[
                '[&>td]:border-b [&>td]:border-slate-100',
                excs.length ? 'cursor-pointer' : '',
                selected ? 'bg-brand-50/70' : 'hover:bg-slate-50',
              ].join(' ')}
            >
              <td className={`${td} relative pl-4 font-medium text-slate-900`}>
                {firstOpen && <span className="absolute inset-y-1 left-0 w-1 rounded-r bg-red-500" aria-hidden />}
                {li.itemCode}
              </td>
              <td className={`${td} max-w-56 truncate text-slate-600`}>{li.description}</td>
              <td className={`${td} text-right tabular-nums`}>{fmtQty(li.invoice.qty)}</td>
              <td className={`${td} text-right tabular-nums`}>{fmtMoney(li.invoice.unitPrice)}</td>
              <CompareCell exc={poQty} dim={dimPo}>{fmtQty(li.po.qty)}</CompareCell>
              <CompareCell exc={poPrice} dim={dimPo}>{fmtMoney(li.po.unitPrice)}</CompareCell>
              <CompareCell exc={doExc} dim={dimDo}>
                {li.do ? (
                  fmtQty(li.do.qty)
                ) : (
                  <>
                    <AlertTriangle className="size-3.5" /> Not Found
                  </>
                )}
              </CompareCell>
              <td className={td}>
                <RowStatus excs={excs} />
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export function HeaderCheckTable({ tab, selectedId, onSelect }: TableProps) {
  const { exceptionFor, rowExceptions } = useLookups()
  return (
    <table className="w-full border-separate border-spacing-0 text-[12px]">
      <thead className="sticky top-0 z-10 bg-white">
        <tr>
          <th />
          <GroupHeader label="Invoice" span={1} />
          <GroupHeader label="Purchase Order" span={1} />
          <GroupHeader label="Delivery Order" span={1} />
          <th />
        </tr>
        <tr className="[&>th]:border-b [&>th]:border-slate-200">
          <th className={`${th} pl-4`}>Field</th>
          <th className={th}>Value</th>
          <th className={th}>Value</th>
          <th className={th}>Value</th>
          <th className={th}>Status</th>
        </tr>
      </thead>
      <tbody>
        {headerFields.map((f) => {
          const excs = rowExceptions(tab, f.id)
          const exc = exceptionFor(tab, f.id, 'header')
          const open = exc && !exc.resolution
          const selected = excs.some((e) => e.id === selectedId)
          // Only flag the cells that actually differ from the invoice value
          const flag = (v: string) => (open && v !== f.invoice && v !== '—' ? exc : undefined)
          return (
            <tr
              key={f.id}
              onClick={() => exc && onSelect(exc.id)}
              className={[
                '[&>td]:border-b [&>td]:border-slate-100',
                exc ? 'cursor-pointer' : '',
                selected ? 'bg-brand-50/70' : 'hover:bg-slate-50',
              ].join(' ')}
            >
              <td className={`${td} relative pl-4 font-medium text-slate-900`}>
                {open && <span className="absolute inset-y-1 left-0 w-1 rounded-r bg-red-500" aria-hidden />}
                {f.label}
              </td>
              <td className={`${td} text-slate-700`}>{f.invoice}</td>
              <CompareCell exc={flag(f.po)} align="left">{f.po}</CompareCell>
              <CompareCell exc={flag(f.do)} align="left">{f.do}</CompareCell>
              <td className={td}>
                <RowStatus excs={excs} />
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
