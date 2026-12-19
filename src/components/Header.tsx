import { Bell, ChevronRight, CircleHelp, RotateCcw } from 'lucide-react'
import { breadcrumb, currentUser } from '../data/shell'

export function Header({ onResetDemo }: { onResetDemo: () => void }) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-1.5 text-[13px]">
          {breadcrumb.map((crumb, i) => {
            const last = i === breadcrumb.length - 1
            return (
              <li key={crumb} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="size-3.5 text-slate-400" aria-hidden />}
                <span
                  className={last ? 'font-semibold text-slate-900' : 'text-slate-500 hover:text-brand-700 cursor-pointer'}
                  aria-current={last ? 'page' : undefined}
                >
                  {crumb}
                </span>
              </li>
            )
          })}
        </ol>
      </nav>
      <div className="flex items-center gap-1">
        <button
          onClick={onResetDemo}
          className="mr-2 inline-flex h-7 items-center gap-1.5 rounded-md border border-dashed border-slate-300 px-2.5 text-[12px] font-medium text-slate-600 hover:border-brand-400 hover:text-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <RotateCcw className="size-3.5" /> Reset demo
        </button>
        <button aria-label="Help" className="grid size-8 place-items-center rounded-md text-slate-500 hover:bg-slate-100">
          <CircleHelp className="size-4" />
        </button>
        <button aria-label="Notifications" className="grid size-8 place-items-center rounded-md text-slate-500 hover:bg-slate-100">
          <Bell className="size-4" />
        </button>
        <div
          className="ml-2 grid size-7 place-items-center rounded-full bg-brand-100 text-[11px] font-semibold text-brand-800"
          title={currentUser.name}
        >
          {currentUser.initials}
        </div>
      </div>
    </header>
  )
}
