import { ArrowLeftRight, History, Info, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { supplierHistory } from '../../data/history'
import { forceReasons, type ForceReason, type ReconException } from '../../data/reconcile'
import { priceDiffPct } from '../../data/rules'
import { Button, Chip } from '../ui'
import { RichText } from './helpers'
import { useRecon } from './state'

interface Props {
  /** Exceptions to force-accept; empty = modal closed */
  targets: ReconException[]
  onClose: () => void
  onConfirm: (reason: ForceReason, comment: string) => void
}

const reasonHints: Record<ForceReason, string> = {
  'Partial delivery': 'Goods arrived in more than one delivery, or the rest is still coming.',
  'Name spelled differently': 'Same party or item, written another way on one document.',
  'Approved price change': 'The buyer agreed the new price with the supplier.',
}

/** A sensible starting reason based on what the exception is about. */
function suggestedReason(e: ReconException | undefined): ForceReason | null {
  if (!e) return null
  if (e.field === 'poPrice') return 'Approved price change'
  if (e.field === 'doQty' || e.field === 'doLine' || e.field === 'poQty') return 'Partial delivery'
  if (e.targetId === 'vendor') return 'Name spelled differently'
  return null
}

function SupplierHistory({ targets }: { targets: ReconException[] }) {
  const [showAll, setShowAll] = useState(false)
  const { patternCount } = useRecon()
  const h = supplierHistory
  const shown = showAll ? h.records : h.records.slice(0, 3)
  const diffs = targets.map(priceDiffPct).filter((d): d is number => d !== null)
  const maxDiff = diffs.length ? Math.max(...diffs.map(Math.abs)) : null

  return (
    <div className="rounded-lg border border-brand-200 bg-brand-50/60 p-3 text-[12px]">
      <div className="flex items-start gap-2">
        <History className="mt-0.5 size-4 shrink-0 text-brand-700" />
        <p className="text-slate-700">
          <span className="font-semibold text-slate-900">“{h.pattern}”</span> has been force-accepted{' '}
          <span className="font-semibold text-slate-900">{patternCount} times</span> {h.period} for {h.supplier}.
        </p>
      </div>

      {maxDiff !== null && (
        <p
          className={[
            'mt-2 flex items-start gap-2 rounded-md px-2 py-1.5',
            maxDiff >= 1 ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800',
          ].join(' ')}
        >
          <Info className="mt-px size-3.5 shrink-0" />
          {maxDiff >= 1
            ? `This change is ${maxDiff.toFixed(1)}%, above the under-1% changes accepted before.`
            : `This change is ${maxDiff.toFixed(1)}%, in line with past accepts.`}
        </p>
      )}

      <table className="mt-2 w-full text-[11px]">
        <thead>
          <tr className="text-left text-slate-400">
            <th className="py-1 font-medium">Date</th>
            <th className="py-1 font-medium">Invoice</th>
            <th className="py-1 font-medium">Item</th>
            <th className="py-1 text-right font-medium">Diff</th>
            <th className="py-1 pl-3 font-medium">By</th>
          </tr>
        </thead>
        <tbody className="text-slate-600">
          {shown.map((r) => (
            <tr key={r.invoice + r.itemCode} className="border-t border-brand-100">
              <td className="py-1 tabular-nums">{r.date}</td>
              <td className="py-1">{r.invoice}</td>
              <td className="py-1">{r.itemCode}</td>
              <td className="py-1 text-right tabular-nums">{r.diffPct.toFixed(1)}%</td>
              <td className="py-1 pl-3">{r.by}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button
        type="button"
        onClick={() => setShowAll(!showAll)}
        className="mt-1 text-[11px] font-medium text-brand-700 hover:underline"
      >
        {showAll ? 'Show fewer' : `Show all ${h.records.length}`}
      </button>
    </div>
  )
}

export function ForceAcceptModal({ targets, onClose, onConfirm }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const isOpen = targets.length > 0
  const [reason, setReason] = useState<ForceReason | null>(null)
  const [comment, setComment] = useState('')

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (isOpen && !d.open) {
      setReason(suggestedReason(targets[0]))
      setComment('')
      d.showModal()
    } else if (!isOpen && d.open) {
      d.close()
    }
  }, [isOpen, targets])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(520px,calc(100vw-32px))] rounded-xl bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-900/40"
    >
      {isOpen && (
        <form
          method="dialog"
          onSubmit={(e) => {
            e.preventDefault()
            if (reason) onConfirm(reason, comment)
          }}
        >
          <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 id={titleId} className="text-[15px] font-semibold text-slate-900">
                Force accept {targets.length > 1 ? `${targets.length} exceptions` : 'exception'}
              </h2>
              <p className="mt-0.5 text-[12px] text-slate-500">The mismatch stays on record, marked as Forced.</p>
            </div>
            <button type="button" aria-label="Close" onClick={onClose} className="grid size-7 place-items-center rounded text-slate-400 hover:bg-slate-100">
              <X className="size-4" />
            </button>
          </div>

          <div className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-4">
            <ul className="space-y-1.5">
              {targets.map((t) => (
                <li key={t.id} className="flex items-start gap-2 rounded-md bg-slate-50 px-2.5 py-2 text-[12px] text-slate-600">
                  <Chip tone={t.severity === 'critical' ? 'danger' : 'warning'}>{t.severity === 'critical' ? 'Critical' : 'Warning'}</Chip>
                  <span>
                    <RichText text={t.message} />
                  </span>
                </li>
              ))}
            </ul>

            <fieldset>
              <legend className="mb-2 text-[12px] font-semibold text-slate-800">Reason</legend>
              <div className="space-y-1.5">
                {forceReasons.map((r) => (
                  <label
                    key={r}
                    className={[
                      'flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 transition-colors',
                      reason === r ? 'border-brand-600 bg-brand-50/50' : 'border-slate-200 hover:border-slate-300',
                    ].join(' ')}
                  >
                    <input
                      type="radio"
                      name="reason"
                      value={r}
                      checked={reason === r}
                      onChange={() => setReason(r)}
                      className="mt-0.5 accent-brand-700"
                    />
                    <span>
                      <span className="block text-[12px] font-medium text-slate-900">{r}</span>
                      <span className="block text-[11px] text-slate-500">{reasonHints[r]}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {reason === 'Approved price change' && <SupplierHistory targets={targets} />}

            <div>
              <label htmlFor="fa-comment" className="mb-1.5 block text-[12px] font-semibold text-slate-800">
                Comment <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="fa-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="e.g. Confirmed with buyer by email on 4 Dec"
                className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-[12px] placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!reason} className="disabled:cursor-not-allowed disabled:opacity-40">
              <ArrowLeftRight className="size-3.5" /> Confirm Force Accept
            </Button>
          </div>
        </form>
      )}
    </dialog>
  )
}
