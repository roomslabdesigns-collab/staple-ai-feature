import { ArrowLeftRight, ChevronLeft, ChevronRight, CircleAlert, CircleCheck } from 'lucide-react'
import type { ReconException } from '../../data/reconcile'
import { Button } from '../ui'
import { RichText } from './helpers'

interface Props {
  selected: ReconException | undefined
  rowOpenCount: number
  position: number // 1-based index in the open list, 0 if not in it
  count: number
  onForceAccept: () => void
  onForceAcceptRow: () => void
  onPrev: () => void
  onNext: () => void
}

export function BottomBar({ selected, rowOpenCount, position, count, onForceAccept, onForceAcceptRow, onPrev, onNext }: Props) {
  const isOpen = !!selected && !selected.resolution
  const r = selected?.resolution

  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 bg-slate-50/80 px-4 py-2.5">
      <div className="flex min-w-0 flex-1 items-center gap-2 text-[12px] text-slate-600">
        {!selected ? (
          <span className="text-slate-400">{count ? 'Select an exception to review it' : 'All exceptions resolved'}</span>
        ) : r ? (
          <>
            <CircleCheck className="size-4 shrink-0 text-emerald-600" />
            <span className="truncate">
              {r.method === 'Auto-accepted'
                ? `Auto-accepted by rule #${r.ruleId}`
                : `${r.method === 'Forced' ? 'Force accepted' : 'Resolved'} by ${r.by}`}{' '}
              · {r.at}
              {r.reason && <span className="text-slate-400"> · {r.reason}</span>}
            </span>
          </>
        ) : (
          <>
            <CircleAlert className="size-4 shrink-0 text-red-500" />
            <span className="truncate">
              <RichText text={selected.message} />
            </span>
          </>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button onClick={onForceAccept} disabled={!isOpen} className="disabled:cursor-not-allowed disabled:opacity-40">
          <ArrowLeftRight className="size-3.5" /> Force Accept
        </Button>
        <Button
          variant="outline"
          onClick={onForceAcceptRow}
          disabled={rowOpenCount === 0}
          className="disabled:cursor-not-allowed disabled:opacity-40"
        >
          Force Accept Row ({rowOpenCount})
        </Button>
        <span className="px-1 text-[11px] tabular-nums text-slate-400">
          {position || '–'} / {count}
        </span>
        <Button variant="outline" onClick={onPrev} disabled={!count} aria-label="Previous exception" className="disabled:opacity-40">
          <ChevronLeft className="size-3.5" /> Prev
        </Button>
        <Button variant="outline" onClick={onNext} disabled={!count} aria-label="Next exception" className="disabled:opacity-40">
          Next <ChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  )
}
