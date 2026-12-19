import { checkTabs, type CheckTab } from '../../data/reconcile'
import { openCountByTab } from './helpers'
import { useRecon } from './state'

export function CheckTabs({ active, onChange }: { active: CheckTab; onChange: (t: CheckTab) => void }) {
  const { exceptions } = useRecon()
  return (
    <div role="tablist" aria-label="Checks" className="flex flex-wrap items-center gap-2">
      {checkTabs.map((t) => {
        const count = openCountByTab(exceptions, t.id)
        const selected = t.id === active
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(t.id)}
            className={[
              'inline-flex h-8 items-center gap-2 rounded-md px-3 text-[12px] transition-colors',
              selected
                ? 'border-2 border-brand-800 bg-white font-semibold text-slate-900'
                : 'border border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800',
            ].join(' ')}
          >
            {t.label}
            <span
              className={[
                'grid h-4 min-w-4 place-items-center rounded px-1 text-[10px] font-semibold',
                count > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-700',
              ].join(' ')}
            >
              {count}
            </span>
          </button>
        )
      })}
    </div>
  )
}
