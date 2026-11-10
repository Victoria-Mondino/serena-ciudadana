import { forwardRef, type ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/cn'

type Variant = 'ghost' | 'outline' | 'glass' | 'soft'

const variants: Record<Variant, string> = {
  ghost: 'text-ink hover:bg-surface-2',
  outline: 'border border-line bg-surface text-ink hover:bg-surface-2',
  glass: 'border border-white/15 bg-white/10 text-white backdrop-blur-md hover:bg-white/20',
  soft: 'bg-surface-2 text-ink hover:bg-line',
}

export interface IconButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  /** Texto accesible obligatorio: los botones solo con ícono necesitan nombre */
  label: string
  variant?: Variant
  children: ReactNode
  badge?: number | boolean
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, variant = 'ghost', className, children, badge, type = 'button', ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type={type}
      whileTap={{ scale: 0.92 }}
      aria-label={label}
      title={label}
      className={cn('relative grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors', variants[variant], className)}
      {...rest}
    >
      {children}
      {badge ? (
        <span
          className={cn(
            'absolute right-1.5 top-1.5 grid min-w-[1.125rem] place-items-center rounded-full bg-red-600 px-1 text-2xs font-bold leading-[1.125rem] text-white ring-2',
            variant === 'glass' ? 'ring-brand-900' : 'ring-surface',
          )}
          aria-hidden
        >
          {typeof badge === 'number' ? (badge > 9 ? '9+' : badge) : ''}
        </span>
      ) : null}
    </motion.button>
  )
})
