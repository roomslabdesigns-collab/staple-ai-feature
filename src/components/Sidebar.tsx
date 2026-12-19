import {
  ArrowLeftRight,
  BookOpen,
  Boxes,
  ChevronsRight,
  Database,
  FileText,
  LineChart,
  Search,
  ShieldCheck,
  Tag,
  type LucideIcon,
} from 'lucide-react'
import { activeNav, navItems, type NavId } from '../data/shell'

const icons: Record<NavId, LucideIcon> = {
  search: Search,
  dashboard: LineChart,
  documents: FileText,
  queues: Boxes,
  models: BookOpen,
  reconciliation: ArrowLeftRight,
  masterData: Database,
  labels: Tag,
  reports: FileText,
  audit: ShieldCheck,
}

/** Placeholder mark: an abstract leaf in a rounded square. Not a real logo. */
function PlaceholderLogo() {
  return (
    <div className="grid size-9 place-items-center rounded-lg bg-brand-500/25 ring-1 ring-white/15" aria-label="Logo placeholder">
      <svg viewBox="0 0 24 24" className="size-5" fill="none">
        <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z" fill="#a9d6d7" />
        <path d="M5 19 13 11" stroke="#0a3236" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  )
}

export function Sidebar() {
  return (
    <aside className="flex w-14 shrink-0 flex-col items-center bg-brand-900 py-3">
      <PlaceholderLogo />
      <nav className="mt-5 flex flex-1 flex-col items-center gap-1" aria-label="Main">
        {navItems.map(({ id, label }) => {
          const Icon = icons[id]
          const active = id === activeNav
          return (
            <button
              key={id}
              title={label}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              className={[
                'relative grid size-9 place-items-center rounded-lg transition-colors',
                active ? 'bg-white/12 text-white' : 'text-brand-200/70 hover:bg-white/8 hover:text-white',
              ].join(' ')}
            >
              {active && <span className="absolute -left-2.5 h-5 w-1 rounded-r bg-brand-200" />}
              <Icon className="size-[18px]" strokeWidth={1.75} />
            </button>
          )
        })}
      </nav>
      <button
        title="Expand"
        aria-label="Expand sidebar"
        className="grid size-9 place-items-center rounded-lg text-brand-200/70 hover:bg-white/8 hover:text-white"
      >
        <ChevronsRight className="size-4" />
      </button>
    </aside>
  )
}
