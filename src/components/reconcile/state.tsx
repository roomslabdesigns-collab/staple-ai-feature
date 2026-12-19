import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { auditSeed, type AuditEntry } from '../../data/audit'
import { supplierHistory } from '../../data/history'
import { exceptions as seed, lineItems, type ForceReason, type ReconException } from '../../data/reconcile'
import { matchesPricePattern, ruleDraft, suggestAfter } from '../../data/rules'
import { currentUser } from '../../data/shell'

export type RuleStatus = 'none' | 'active' | 'dismissed'

export interface ActiveRule {
  id: number
  maxAmount: number
  endDate: string
  approvedOn: string
  autoAccepted: number
}

interface ReconState {
  exceptions: ReconException[]
  open: ReconException[]
  resolved: ReconException[]
  audit: AuditEntry[]
  /** Force-accepts of the "price under 1%" pattern this month: demo history + this session */
  patternCount: number
  showRuleSuggestion: boolean
  rule: ActiveRule | null
  ruleStatus: RuleStatus
  /** Fake behaviour: marks the given exceptions as Forced in memory. Nothing is saved. */
  forceAccept: (ids: string[], reason: ForceReason, comment: string) => void
  approveRule: (maxAmount: number, endDate: string) => void
  dismissRule: () => void
}

const Ctx = createContext<ReconState | null>(null)

const pad = (n: number) => String(n).padStart(2, '0')
const stamp = (d = new Date()) =>
  `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
const longDate = (d = new Date()) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const clock = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

const itemCode = (e: ReconException) => lineItems.find((l) => l.id === e.targetId)?.itemCode ?? e.targetId

export function ReconProvider({ children }: { children: ReactNode }) {
  const [exceptions, setExceptions] = useState<ReconException[]>(seed)
  const [audit, setAudit] = useState<AuditEntry[]>(auditSeed)
  const [sessionPatternAccepts, setSessionPatternAccepts] = useState(0)
  const [ruleStatus, setRuleStatus] = useState<RuleStatus>('none')
  const [rule, setRule] = useState<ActiveRule | null>(null)

  const value = useMemo<ReconState>(() => {
    const open = exceptions.filter((e) => !e.resolution)
    const log = (entry: Omit<AuditEntry, 'id' | 'date' | 'time'>) =>
      setAudit((a) => [...a, { ...entry, id: `a${a.length + 1}`, date: longDate(), time: clock() }])

    const forceAccept: ReconState['forceAccept'] = (ids, reason, comment) => {
      const at = stamp()
      const targets = open.filter((e) => ids.includes(e.id))
      setExceptions((list) =>
        list.map((e) =>
          ids.includes(e.id) && !e.resolution
            ? { ...e, resolution: { method: 'Forced', by: currentUser.name, at, reason, comment: comment.trim() || undefined } }
            : e,
        ),
      )
      setSessionPatternAccepts((n) => n + targets.filter((e) => matchesPricePattern(e)).length)
      for (const t of targets) {
        log({
          action: `${itemCode(t)} ${t.title.toLowerCase()} force accepted`,
          by: currentUser.shortName,
          detail: [reason, comment.trim()].filter(Boolean).join(' · '),
        })
      }
    }

    const approveRule: ReconState['approveRule'] = (maxAmount, endDate) => {
      const at = stamp()
      const matched = open.filter((e) => matchesPricePattern(e, maxAmount))
      const ids = matched.map((e) => e.id)
      setExceptions((list) =>
        list.map((e) =>
          ids.includes(e.id)
            ? { ...e, resolution: { method: 'Auto-accepted', ruleId: ruleDraft.id, by: `Rule #${ruleDraft.id}`, at } }
            : e,
        ),
      )
      const approvedOn = longDate()
      setRule({ id: ruleDraft.id, maxAmount, endDate, approvedOn, autoAccepted: ids.length })
      setRuleStatus('active')
      log({
        action: `Rule #${ruleDraft.id} approved`,
        by: currentUser.shortName,
        detail: `Price under 1% · up to ${ruleDraft.currency} ${maxAmount.toLocaleString('en-SG')} per line · ends ${longDate(new Date(`${endDate}T00:00`))} · ${ids.length} exception${ids.length === 1 ? '' : 's'} auto-accepted`,
      })
    }

    const patternCount = supplierHistory.records.length + sessionPatternAccepts

    return {
      exceptions,
      open,
      resolved: exceptions.filter((e) => e.resolution),
      audit,
      patternCount,
      showRuleSuggestion: ruleStatus === 'none' && patternCount >= suggestAfter,
      rule,
      ruleStatus,
      forceAccept,
      approveRule,
      dismissRule: () => setRuleStatus('dismissed'),
    }
  }, [exceptions, audit, sessionPatternAccepts, ruleStatus, rule])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useRecon() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useRecon must be used inside <ReconProvider>')
  return v
}
