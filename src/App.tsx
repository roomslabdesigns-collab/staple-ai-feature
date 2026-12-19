import { Anchor, ChevronLeft, Columns3, Download, MoreHorizontal, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Header } from './components/Header'
import { BottomBar } from './components/reconcile/BottomBar'
import { CheckTabs } from './components/reconcile/CheckTabs'
import { HeaderCheckTable, LineItemsTable } from './components/reconcile/CheckTables'
import { DocumentSummary } from './components/reconcile/DocumentSummary'
import { ExceptionsPanel } from './components/reconcile/ExceptionsPanel'
import { ForceAcceptModal } from './components/reconcile/ForceAcceptModal'
import { ReconProvider, useRecon } from './components/reconcile/state'
import { Sidebar } from './components/Sidebar'
import { Button, Card, Chip } from './components/ui'
import type { CheckTab, ForceReason } from './data/reconcile'
import { documentHeader as doc, footerLabel } from './data/shell'

function ReconcileScreen() {
  const { exceptions, open, forceAccept } = useRecon()
  const [tab, setTab] = useState<CheckTab>('po')
  const [selectedId, setSelectedId] = useState<string | null>('e3')
  const [forceIds, setForceIds] = useState<string[]>([])

  const selected = exceptions.find((e) => e.id === selectedId)
  const position = open.findIndex((e) => e.id === selectedId)
  const rowOpen = selected
    ? open.filter((e) => e.tab === selected.tab && e.targetId === selected.targetId)
    : []

  // Selecting an exception also jumps to the check tab it belongs to
  const select = (id: string) => {
    const e = exceptions.find((x) => x.id === id)
    if (!e) return
    setSelectedId(id)
    setTab(e.tab)
  }

  // Switching tabs by hand moves the selection into that tab, so Force Accept never acts on a hidden exception
  const changeTab = (t: CheckTab) => {
    setTab(t)
    if (selected?.tab !== t) setSelectedId(open.find((e) => e.tab === t)?.id ?? null)
  }

  const step = (dir: 1 | -1) => {
    const n = open.length
    if (!n) return
    const next = position < 0 ? (dir === 1 ? 0 : n - 1) : (position + dir + n) % n
    select(open[next].id)
  }

  const confirmForce = (reason: ForceReason, comment: string) => {
    // Move on to the next open exception after the ones just accepted
    const remaining = open.filter((e) => !forceIds.includes(e.id))
    const from = Math.max(position, 0)
    const next = remaining.find((e) => open.indexOf(e) > from) ?? remaining[0]
    forceAccept(forceIds, reason, comment)
    setForceIds([])
    if (next) select(next.id)
  }

  const reconciled = open.length === 0

  return (
    <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-4">
      {/* Document toolbar */}
      <Card className="flex flex-wrap items-center gap-3 px-3 py-2">
        <button aria-label="Back" className="grid size-7 place-items-center rounded-md text-slate-500 hover:bg-slate-100">
          <ChevronLeft className="size-4" />
        </button>
        <span className="font-semibold text-slate-900">{doc.fileName}</span>
        <Chip tone={reconciled ? 'success' : doc.status.tone}>{reconciled ? 'Reconciled' : doc.status.label}</Chip>
        <span className="flex items-center gap-1 text-[12px] text-slate-500">
          <Anchor className="size-3.5" /> Anchor:
          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700">{doc.anchor}</span>
        </span>

        <div className="ml-auto flex items-center gap-2">
          <span className="text-[12px] text-slate-500">
            Last sync: <span className="font-semibold text-slate-700">{doc.lastSync}</span>
          </span>
          <Button>
            <Download className="size-3.5" /> Export
          </Button>
          <Button variant="ghost" aria-label="Refresh" className="px-2">
            <RefreshCw className="size-3.5" />
          </Button>
          <Chip tone={reconciled ? 'success' : 'danger'}>
            {open.length} Exception{open.length === 1 ? '' : 's'}
          </Chip>
          <Button variant="ghost" aria-label="More" className="px-2">
            <MoreHorizontal className="size-4" />
          </Button>
        </div>
      </Card>

      {/* Body: main work area + right exceptions panel */}
      <div className="grid min-h-[520px] flex-1 grid-cols-[minmax(0,1fr)_320px] gap-3">
        <div className="flex min-h-0 min-w-0 flex-col gap-3">
          <DocumentSummary />
          <Card className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5">
              <CheckTabs active={tab} onChange={changeTab} />
              <Button variant="ghost" aria-label="Manage columns" className="px-2">
                <Columns3 className="size-4" />
              </Button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto">
              {tab === 'header' ? (
                <HeaderCheckTable tab={tab} selectedId={selectedId} onSelect={select} />
              ) : (
                <LineItemsTable tab={tab} selectedId={selectedId} onSelect={select} />
              )}
            </div>
            <BottomBar
              selected={selected}
              rowOpenCount={rowOpen.length}
              position={position + 1}
              count={open.length}
              onForceAccept={() => selected && !selected.resolution && setForceIds([selected.id])}
              onForceAcceptRow={() => setForceIds(rowOpen.map((e) => e.id))}
              onPrev={() => step(-1)}
              onNext={() => step(1)}
            />
          </Card>
        </div>
        <ExceptionsPanel selectedId={selectedId} onSelect={select} />
      </div>

      <ForceAcceptModal
        targets={exceptions.filter((e) => forceIds.includes(e.id))}
        onClose={() => setForceIds([])}
        onConfirm={confirmForce}
      />
    </main>
  )
}

export default function App() {
  // Changing the key remounts the screen, putting every demo value back to its starting state
  const [demoRun, setDemoRun] = useState(0)
  return (
    <div className="flex h-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onResetDemo={() => setDemoRun((n) => n + 1)} />
        <ReconProvider key={demoRun}>
          <ReconcileScreen />
        </ReconProvider>
        <footer className="shrink-0 border-t border-slate-200 bg-white px-5 py-2 text-[11px] text-slate-400">
          {footerLabel}
        </footer>
      </div>
    </div>
  )
}
