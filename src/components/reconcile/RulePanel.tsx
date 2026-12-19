import { ShieldCheck, Sparkles, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { lineItems } from '../../data/reconcile'
import { humanReviewNote, lineAmount, matchesPricePattern, priceDiffPct, pricePattern, ruleDraft } from '../../data/rules'
import { Button } from '../ui'
import { fmtMoney } from './helpers'
import { useRecon } from './state'

interface Props {
  open: boolean
  onClose: () => void
  onApproved: () => void
}

const todayIso = () => new Date().toISOString().slice(0, 10)

function ConditionRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-[12px]">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-medium text-slate-900">{value}</span>
    </div>
  )
}

export function RulePanel({ open, onClose, onApproved }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const { open: openExceptions, patternCount, approveRule, dismissRule } = useRecon()
  const [maxAmount, setMaxAmount] = useState(String(ruleDraft.defaultMaxAmount))
  const [endDate, setEndDate] = useState(ruleDraft.defaultEndDate)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    else if (!open && d.open) d.close()
  }, [open])

  const amount = Number(maxAmount)
  const amountValid = maxAmount.trim() !== '' && Number.isFinite(amount) && amount > 0
  const dateValid = endDate !== '' && endDate > todayIso()
  const preview = amountValid ? openExceptions.filter((e) => matchesPricePattern(e, amount)) : []
  // Matches the pattern but sits above the limit: stays with a person
  const overLimit = amountValid ? openExceptions.filter((e) => matchesPricePattern(e) && !matchesPricePattern(e, amount)) : []

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="ml-auto mr-0 h-dvh max-h-dvh w-[min(420px,100vw)] max-w-none bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-900/30"
    >
      {open && (
        <form
          noValidate
          className="flex h-full flex-col"
          onSubmit={(e) => {
            e.preventDefault()
            if (!amountValid || !dateValid) return
            approveRule(amount, endDate)
            onApproved()
          }}
        >
          <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-brand-700">
                <Sparkles className="size-3.5" /> Suggested rule
              </p>
              <h2 id={titleId} className="mt-0.5 text-[15px] font-semibold text-slate-900">
                Auto-accept rule #{ruleDraft.id}
              </h2>
              <p className="mt-0.5 text-[12px] text-slate-500">
                Based on {patternCount} force-accepts of this exception this month.
              </p>
            </div>
            <button type="button" aria-label="Close" onClick={onClose} className="grid size-7 place-items-center rounded text-slate-400 hover:bg-slate-100">
              <X className="size-4" />
            </button>
          </div>

          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
            <section>
              <h3 className="text-[12px] font-semibold text-slate-800">Condition</h3>
              <div className="mt-1.5 divide-y divide-slate-100 rounded-lg border border-slate-200 px-3">
                <ConditionRow label="Supplier" value={pricePattern.supplier} />
                <ConditionRow label="Exception" value="Invoice unit price differs from PO" />
                <ConditionRow label="Difference" value={`Under ${pricePattern.maxDiffPct}%`} />
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-[12px] font-semibold text-slate-800">Limits</h3>
              <div>
                <label htmlFor="rule-max" className="mb-1 block text-[12px] text-slate-600">
                  Maximum line amount
                </label>
                <div className="flex items-center rounded-lg border border-slate-300 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-200">
                  <span className="pl-3 text-[12px] text-slate-400">{ruleDraft.currency}</span>
                  <input
                    id="rule-max"
                    type="number"
                    min={0}
                    step="any"
                    inputMode="decimal"
                    value={maxAmount}
                    onChange={(e) => setMaxAmount(e.target.value)}
                    aria-invalid={!amountValid}
                    className="w-full bg-transparent px-2 py-2 text-[12px] tabular-nums outline-none"
                  />
                </div>
                {!amountValid && <p className="mt-1 text-[11px] text-red-600">Enter an amount above 0.</p>}
              </div>
              <div>
                <label htmlFor="rule-end" className="mb-1 block text-[12px] text-slate-600">
                  Rule ends on
                </label>
                <input
                  id="rule-end"
                  type="date"
                  min={todayIso()}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  aria-invalid={!dateValid}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[12px] outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
                />
                {!dateValid && <p className="mt-1 text-[11px] text-red-600">Pick a date after today.</p>}
              </div>
            </section>

            <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-[12px] text-amber-900 ring-1 ring-inset ring-amber-200">
              <ShieldCheck className="mt-px size-4 shrink-0" />
              {humanReviewNote}
            </p>

            <section>
              <h3 className="text-[12px] font-semibold text-slate-800">
                Will auto-accept now <span className="font-normal text-slate-400">({preview.length} in this set)</span>
              </h3>
              {preview.length === 0 ? (
                <p className="mt-1.5 text-[12px] text-slate-400">No open exceptions match these limits.</p>
              ) : (
                <ul className="mt-1.5 space-y-1">
                  {preview.map((e) => {
                    const li = lineItems.find((l) => l.id === e.targetId)
                    return (
                      <li key={e.id} className="flex justify-between rounded-md bg-slate-50 px-2.5 py-1.5 text-[12px]">
                        <span className="font-medium text-slate-800">{li?.itemCode}</span>
                        <span className="tabular-nums text-slate-500">
                          {priceDiffPct(e)?.toFixed(2)}% · {ruleDraft.currency} {fmtMoney(lineAmount(e))}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
              {overLimit.length > 0 && (
                <p className="mt-1.5 text-[11px] text-slate-500">
                  {overLimit.length} more match{overLimit.length === 1 ? 'es' : ''} the condition but {overLimit.length === 1 ? 'is' : 'are'} above the limit, so a person reviews {overLimit.length === 1 ? 'it' : 'them'}.
                </p>
              )}
            </section>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                dismissRule()
                onClose()
              }}
            >
              Dismiss
            </Button>
            <Button type="submit" disabled={!amountValid || !dateValid} className="disabled:cursor-not-allowed disabled:opacity-40">
              Approve rule
            </Button>
          </div>
        </form>
      )}
    </dialog>
  )
}
