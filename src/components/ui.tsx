import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react'
import type { ChipTone } from '../data/shell'

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ')

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cx('rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]', className)}
      {...props}
    />
  )
}

type ButtonVariant = 'primary' | 'outline' | 'ghost'

export function Button({
  variant = 'primary',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  const styles: Record<ButtonVariant, string> = {
    primary: 'bg-brand-800 text-white hover:bg-brand-700 active:bg-brand-900',
    outline: 'border border-slate-300 bg-white text-slate-700 hover:border-brand-400 hover:text-brand-800',
    ghost: 'text-slate-500 hover:bg-slate-100 hover:text-slate-800',
  }
  return (
    <button
      className={cx(
        'inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[12px] font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500',
        styles[variant],
        className,
      )}
      {...props}
    />
  )
}

const chipTones: Record<ChipTone, string> = {
  danger: 'bg-red-50 text-red-700 ring-red-200',
  warning: 'bg-amber-50 text-amber-700 ring-amber-200',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  neutral: 'bg-slate-100 text-slate-600 ring-slate-200',
  brand: 'bg-brand-50 text-brand-700 ring-brand-200',
}

export function Chip({ tone = 'neutral', children }: { tone?: ChipTone; children: ReactNode }) {
  return (
    <span
      className={cx(
        'inline-flex h-5 items-center gap-1 rounded-full px-2 text-[11px] font-medium ring-1 ring-inset whitespace-nowrap',
        chipTones[tone],
      )}
    >
      {children}
    </span>
  )
}
