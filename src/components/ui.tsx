import { Slot } from '@radix-ui/react-slot'
import * as Label from '@radix-ui/react-label'
import * as Switch from '@radix-ui/react-switch'
import { cva, type VariantProps } from 'class-variance-authority'
import { ChevronLeft, ChevronRight, Settings } from 'lucide-react'
import { useId, type ButtonHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { cn } from '../lib/cn'
import { addDays, shiftMonth } from '../lib/dates'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-45 active:not-disabled:scale-[0.98]',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-accent-fg',
        secondary: 'bg-accent-soft text-accent',
        teal: 'bg-teal text-teal-fg',
        outline: 'border border-line bg-card text-ink',
        ghost: 'bg-transparent text-ink',
        danger: 'bg-[#9f2a22] text-white',
      },
      size: {
        md: 'h-11 px-4 text-[15px]',
        sm: 'h-9 px-3 text-sm',
        icon: 'h-11 w-11',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }

export function Button({ className, variant, size, asChild, type, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      type={asChild ? undefined : (type ?? 'button')}
      {...props}
    />
  )
}

export function IconButton({
  label,
  children,
  onClick,
  href,
}: {
  label: string
  children: ReactNode
  onClick?: () => void
  href?: string
}) {
  const className = 'inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-card text-ink'
  if (href) {
    return (
      <a href={href} aria-label={label} className={className}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" aria-label={label} onClick={onClick} className={className}>
      {children}
    </button>
  )
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn('rounded-2xl border border-line bg-card p-4', className)}>{children}</section>
}

export function Empty({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-4 py-8 text-center">
      <p className="font-medium">{title}</p>
      {body && <p className="mx-auto mt-1 max-w-xs text-sm leading-relaxed text-muted">{body}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  )
}

export function Bar({
  value,
  max = 100,
  tone = 'teal',
}: {
  value: number
  max?: number
  tone?: 'teal' | 'accent' | 'bad'
}) {
  const pct = max <= 0 ? 0 : Math.max(0, Math.min(100, (value / max) * 100))
  const color = tone === 'accent' ? 'bg-accent' : tone === 'bad' ? 'bg-[#9f2a22]' : 'bg-teal'
  return (
    <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn('h-full rounded-full', color)} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string }[]
  label: string
}) {
  return (
    <div className="flex rounded-xl bg-line/80 p-1" role="tablist" aria-label={label}>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'h-9 flex-1 rounded-lg px-2 text-sm font-medium',
              selected ? 'bg-card text-ink shadow-sm' : 'text-muted',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  inputMode,
  hint,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  inputMode?: 'text' | 'decimal' | 'numeric'
  hint?: string
}) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <Label.Root htmlFor={id} className="text-sm font-medium">
        {label}
      </Label.Root>
      <input
        id={id}
        value={value}
        type={type}
        inputMode={inputMode}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        className="h-12 w-full rounded-xl border border-line bg-paper px-3 text-base text-ink outline-none placeholder:text-muted/70 focus:border-accent"
      />
      {hint && <p className="text-xs leading-relaxed text-muted">{hint}</p>}
    </div>
  )
}

export function TextArea({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <Label.Root htmlFor={id} className="text-sm font-medium">
        {label}
      </Label.Root>
      <textarea
        id={id}
        value={value}
        rows={3}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="w-full resize-none rounded-xl border border-line bg-paper px-3 py-3 text-base text-ink outline-none placeholder:text-muted/70 focus:border-accent"
      />
    </div>
  )
}

export function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
} & Pick<SelectHTMLAttributes<HTMLSelectElement>, 'children'>) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <Label.Root htmlFor={id} className="text-sm font-medium">
        {label}
      </Label.Root>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 w-full rounded-xl border border-line bg-paper px-3 text-base text-ink outline-none focus:border-accent"
      >
        {children}
      </select>
    </div>
  )
}

export function SwitchField({
  label,
  hint,
  checked,
  onCheckedChange,
}: {
  label: string
  hint?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3 py-3">
      <div>
        <Label.Root htmlFor={id} className="text-sm font-medium">
          {label}
        </Label.Root>
        {hint && <p className="mt-0.5 text-xs leading-relaxed text-muted">{hint}</p>}
      </div>
      <Switch.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="relative h-7 w-12 shrink-0 rounded-full bg-line data-[state=checked]:bg-teal"
      >
        <Switch.Thumb className="block h-6 w-6 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[22px]" />
      </Switch.Root>
    </div>
  )
}

export function PageHeader({
  title,
  subtitle,
  action,
  settingsLabel,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
  settingsLabel?: string
}) {
  return (
    <header className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-display text-[1.85rem] leading-none tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm leading-relaxed text-muted">{subtitle}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {action}
        {settingsLabel && (
          <IconButton label={settingsLabel} href="#/settings">
            <Settings className="h-5 w-5" />
          </IconButton>
        )}
      </div>
    </header>
  )
}

export function DatePager({
  label,
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
}: {
  label: string
  onPrev: () => void
  onNext: () => void
  prevLabel: string
  nextLabel: string
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <IconButton label={prevLabel} onClick={onPrev}>
        <ChevronLeft className="h-5 w-5" />
      </IconButton>
      <p className="text-center text-sm font-semibold">{label}</p>
      <IconButton label={nextLabel} onClick={onNext}>
        <ChevronRight className="h-5 w-5" />
      </IconButton>
    </div>
  )
}

export function shiftDate(iso: string, delta: number): string {
  return addDays(iso, delta)
}

export function shiftMonthKey(ym: string, delta: number): string {
  return shiftMonth(ym, delta)
}

export function FieldError({ children }: { children: string }) {
  return <p className="text-sm text-bad">{children}</p>
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{children}</h2>
}
