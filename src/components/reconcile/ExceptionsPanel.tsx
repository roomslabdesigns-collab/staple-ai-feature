import { CheckCircle2, Lightbulb, X } from 'lucide-react'
import { useState } from 'react'
import type { ReconException } from '../../data/reconcile'
import { pricePattern } from '../../data/rules'
import { Button, Card, Chip } from '../ui'
import { RichText } from './helpers'
import { RulePanel } from './RulePanel'
import { useRecon } from './state'

interface Props {
  selectedId: string | null
  onSelect: (id: string) => void
}

type View = 'open' | 'resolved' | 'audit'

export function resolutionLabel(e: ReconException) {
  const r = e.resolution
  if (!r) return ''
  if (r.method === 'Auto-accepted') return `Auto-accepted by rule #${r.ruleId}`
  return `${r.method === 'Forced' ? 'Force accepted' : 'Resolved'} by ${r.by}`
}

function ExceptionCard({ e, selected, onSelect }: { e: ReconException; selected: boolean; onSelect: () => void }) {
  const r = e.resolution
  return (
    <button
      onClick={onSelect}
      aria-pressed={selected}
      className={[
        'w-full rounded-lg border bg-white p-3 text-left transition-colors',
        selected ? 'border-red-400 ring-1 ring-red-200' : 'border-slate-200 hover:border-slate-300',
      ].join(' ')}
    >
      <div className="flex items-center gap-1.5">
        {r ? (
          <Chip tone={r.method === 'Forced' ? 'warning' : r.method === 'Auto-accepted' ? 'brand' : 'success'}>{r.method}</Chip>
        ) : (
          <Chip tone={e.severity === 'critical' ? 'danger' : 'warning'}>{e.severity === 'critical' ? 'Critical' : 'Warning'}</Chip>
        )}
        <span className="truncate text-[11px] font-medium text-slate-500">{e.title}</span>
      </div>
      <p className="mt-1.5 text-[12px] leading-snug text-slate-600">
        <RichText text={e.message} />
      </p>
      {r && (
        <div className="mt-2 space-y-1 border-t border-slate-100 pt-2 text-[11px]">
          {r.reason && (
            <p className="text-slate-600">
              <span className="text-slate-400">Reason:</span> {r.reason}
            </p>
          )}
          {r.comment && <p className="italic text-slate-500">“{r.comment}”</p>}
          <p className={r.method === 'Auto-accepted' ? 'font-medium text-brand-700' : 'text-slate-400'}>
            {resolutionLabel(e)} · <span className="font-normal text-slate-400">{r.at}</span>
          </p>
        </div>
      )}
    </button>
  )
}

function Section({ title, items, selectedId, onSelect }: { title: string; items: ReconException[] } & Props) {
  if (!items.length) return null
  return (
    <section className="space-y-2">
      <h3 className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
        <span className="size-1.5 rounded-full bg-red-500" aria-hidden />
        {title}
        <span className="rounded bg-slate-100 px-1.5 text-[10px] font-medium text-slate-500">{items.length}</span>
      </h3>
      {items.map((e) => (
        <ExceptionCard key={e.id} e={e} selected={e.id === selectedId} onSelect={() => onSelect(e.id)} />
      ))}
    </section>
  )
}

function AuditTrail() {
  const { audit } = useRecon()
  return (
    <ol className="relative space-y-3 border-l border-slate-200 pl-4">
      {[...audit].reverse().map((a) => (
        <li key={a.id} className="relative">
          <span
            className={[
              'absolute top-1 -left-[21px] size-2.5 rounded-full ring-2 ring-white',
              a.action.startsWith('Rule #') ? 'bg-brand-600' : a.by === 'System' ? 'bg-slate-300' : 'bg-amber-400',
            ].join(' ')}
            aria-hidden
          />
          <p className="text-[12px] font-medium text-slate-800">
            {a.action} by {a.by} · {a.date}
          </p>
          <p className="text-[11px] text-slate-400">
            {a.time}
            {a.detail && ` · ${a.detail}`}
          </p>
        </li>
      ))}
    </ol>
  )
}

function RuleBanner({ onReview, onViewAudit }: { onReview: () => void; onViewAudit: () => void }) {
  const { showRuleSuggestion, patternCount, rule } = useRecon()
  if (showRuleSuggestion) {
    return (
      <div role="status" className="mx-4 mt-3 rounded-lg border border-brand-200 bg-brand-50 p-3">
        <div className="flex items-start gap-2">
          <Lightbulb className="mt-px size-4 shrink-0 text-brand-700" />
          <p className="text-[12px] leading-snug text-slate-700">
            You've accepted '{pricePattern.label}' <span className="font-semibold text-slate-900">{patternCount} times</span> this month.
            Create a rule?
          </p>
        </div>
        <div className="mt-2 flex justify-end">
          <Button onClick={onReview} className="h-7 px-2.5">
            Review rule
          </Button>
        </div>
      </div>
    )
  }
  if (rule) {
    return (
      <div role="status" className="mx-4 mt-3 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-[12px] text-emerald-900">
        <CheckCircle2 className="mt-px size-4 shrink-0 text-emerald-600" />
        <p>
          Rule #{rule.id} is active · {rule.autoAccepted} exception{rule.autoAccepted === 1 ? '' : 's'} auto-accepted.{' '}
          <button onClick={onViewAudit} className="font-medium text-emerald-800 underline underline-offset-2">
            View audit trail
          </button>
        </p>
      </div>
    )
  }
  return null
}

export function ExceptionsPanel({ selectedId, onSelect }: Props) {
  const { exceptions, open: openExceptions, resolved: resolvedExceptions, audit } = useRecon()
  const [view, setView] = useState<View>('open')
  const [criticalOnly, setCriticalOnly] = useState(false)
  const [ruleOpen, setRuleOpen] = useState(false)

  const total = exceptions.length
  const resolved = resolvedExceptions.length
  const warnings = openExceptions.filter((e) => e.severity === 'warning').length

  const list = (view === 'open' ? openExceptions : resolvedExceptions).filter(
    (e) => !criticalOnly || e.severity === 'critical',
  )
  const comparison = list.filter((e) => e.tab !== 'header')
  const header = list.filter((e) => e.tab === 'header')

  const views: { id: View; label: string; count: number }[] = [
    { id: 'open', label: 'Exceptions', count: openExceptions.length },
    { id: 'resolved', label: 'Resolved', count: resolved },
    { id: 'audit', label: 'Audit trail', count: audit.length },
  ]

  return (
    <Card className="flex min-h-0 flex-col">
      <RuleBanner onReview={() => setRuleOpen(true)} onViewAudit={() => setView('audit')} />

      <div className="flex items-start justify-between px-4 pt-3">
        <div>
          <h2 className="text-[13px] font-semibold text-slate-900">Exceptions</h2>
          <p className="text-[11px] text-slate-500">Resolve the exceptions in this set</p>
        </div>
        <button aria-label="Close panel" className="grid size-6 place-items-center rounded text-slate-400 hover:bg-slate-100">
          <X className="size-4" />
        </button>
      </div>

      <div className="mx-4 mt-3 grid grid-cols-3 rounded-lg bg-slate-100 p-0.5 text-[12px]" role="tablist">
        {views.map((v) => (
          <button
            key={v.id}
            role="tab"
            aria-selected={view === v.id}
            onClick={() => setView(v.id)}
            className={[
              'flex h-7 items-center justify-center gap-1 rounded-md font-medium whitespace-nowrap',
              view === v.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800',
            ].join(' ')}
          >
            {v.label}
            {v.id !== 'audit' && <span className="rounded bg-slate-200/70 px-1 text-[10px]">{v.count}</span>}
          </button>
        ))}
      </div>

      <div className="mx-4 mt-3 border-b border-slate-100 pb-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-500">Your Progress</span>
          <span className="font-semibold text-slate-800">
            {resolved} of {total} resolved
          </span>
        </div>
        <div
          className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={resolved}
          aria-label="Exceptions resolved"
        >
          <div className="h-full rounded-full bg-brand-700 transition-[width] duration-500" style={{ width: `${(resolved / total) * 100}%` }} />
        </div>
        {view !== 'audit' && (
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
            <span>
              {openExceptions.length} exceptions · {warnings} warnings
            </span>
            <label className="flex cursor-pointer items-center gap-1.5">
              <span>Critical only</span>
              <input
                type="checkbox"
                className="peer sr-only"
                checked={criticalOnly}
                onChange={(ev) => setCriticalOnly(ev.target.checked)}
              />
              <span className="relative h-4 w-7 rounded-full bg-slate-300 transition-colors peer-checked:bg-brand-700 peer-focus-visible:outline-2 peer-focus-visible:outline-brand-500 after:absolute after:top-0.5 after:left-0.5 after:size-3 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-3" />
            </label>
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-3">
        {view === 'audit' ? (
          <AuditTrail />
        ) : list.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-[12px] text-slate-400">
            <CheckCircle2 className="size-6 text-emerald-500" />
            Nothing to show with this filter.
          </div>
        ) : (
          <>
            <Section title="Comparison Exceptions" items={comparison} selectedId={selectedId} onSelect={onSelect} />
            <Section title="Header Exceptions" items={header} selectedId={selectedId} onSelect={onSelect} />
          </>
        )}
      </div>

      <RulePanel
        open={ruleOpen}
        onClose={() => setRuleOpen(false)}
        onApproved={() => {
          setRuleOpen(false)
          setView('resolved')
        }}
      />
    </Card>
  )
}
