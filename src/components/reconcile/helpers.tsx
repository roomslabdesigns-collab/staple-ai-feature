import type { CheckTab, ExceptionField, ReconException } from '../../data/reconcile'

type List = ReconException[]

export const openCountByTab = (list: List, tab: CheckTab) => list.filter((e) => e.tab === tab && !e.resolution).length

export function exceptionFor(list: List, tab: CheckTab, targetId: string, field: ExceptionField): ReconException | undefined {
  // Prefer an open exception over a resolved one on the same cell
  const matches = list.filter((e) => e.tab === tab && e.targetId === targetId && e.field === field)
  return matches.find((e) => !e.resolution) ?? matches[0]
}

export function rowExceptions(list: List, tab: CheckTab, targetId: string) {
  return list.filter((e) => e.tab === tab && e.targetId === targetId)
}

/** Renders **bold** segments in exception messages. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold text-slate-900">
            {p}
          </strong>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  )
}

export const fmtQty = (n: number) => n.toLocaleString('en-SG')
export const fmtMoney = (n: number) => n.toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
