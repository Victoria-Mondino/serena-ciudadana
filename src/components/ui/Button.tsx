import { forwardRef, type ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { Spinner } from './Spinner'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'glass' | 'white'
type Size = 'sm' | 'md' | 'lg'

const base =
  'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50'

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-primary-fg shadow-sm shadow-primary/25 hover:bg-primary/90',
  secondary: 'bg-primary-soft text-primary-ink hover:bg-primary/15',
  outline: 'border border-line bg-surface text-ink hover:bg-surface-2',
  ghost: 'text-ink hover:bg-surface-2',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  success: 'bg-emerald-700 text-white hover:bg-emerald-800',
  glass: 'border border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20',
  white: 'bg-white text-brand-900 shadow-sm hover:bg-white/90',
}

// Todos los tamaños respetan el mínimo táctil de 44px (sm queda en 44, md 48, lg 56)
const sizes: Record<Size, string> = {
  sm: 'h-11 px-4 text-sm',
  md: 'h-12 px-5 text-[0.9375rem]',
  lg: 'h-14 px-6 text-base',
}

interface CommonProps {
  variant?: Variant
  size?: Size
  loading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  fullWidth?: boolean
}

export type ButtonProps = CommonProps & Omit<HTMLMotionProps<'button'>, 'children'> & { children?: ReactNode }

export function buttonClasses({ variant = 'primary', size = 'md', fullWidth }: CommonProps = {}) {
  return cn(base, variants[variant], sizes[size], fullWidth && 'w-full')
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, leftIcon, rightIcon, fullWidth, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type={type}
      whileTap={{ scale: 0.97 }}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonClasses({ variant, size, fullWidth }), className)}
      {...rest}
    >
      {loading ? <Spinner className="h-4 w-4" /> : leftIcon}
      <span className={cn(loading && 'opacity-90')}>{children}</span>
      {!loading && rightIcon}
    </motion.button>
  )
})

/** Mismo estilo que Button, pero navega (React Router) */
export function ButtonLink({
  variant,
  size,
  fullWidth,
  leftIcon,
  rightIcon,
  className,
  children,
  ...rest
}: CommonProps & LinkProps & { children: ReactNode }) {
  return (
    <Link className={cn(buttonClasses({ variant, size, fullWidth }), 'active:scale-[0.97]', className)} {...rest}>
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </Link>
  )
}
