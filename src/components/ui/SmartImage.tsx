import { useState, type ReactNode } from 'react'
import { ImageOff } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Imagen con carga progresiva y un respaldo prolijo si la URL falla */
export function SmartImage({
  src,
  alt,
  className,
  fallbackIcon,
  eager,
}: {
  src: string
  alt: string
  className?: string
  fallbackIcon?: ReactNode
  eager?: boolean
}) {
  const [estado, setEstado] = useState<'cargando' | 'ok' | 'error'>('cargando')
  return (
    <div className={cn('relative overflow-hidden bg-surface-2', className)}>
      {estado !== 'ok' && (
        <div
          className={cn(
            'absolute inset-0 grid place-items-center bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 text-white/60',
            estado === 'cargando' && 'animate-pulse',
          )}
          aria-hidden
        >
          {estado === 'error' && (fallbackIcon ?? <ImageOff className="h-8 w-8" />)}
        </div>
      )}
      {estado !== 'error' && (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setEstado('ok')}
          onError={() => setEstado('error')}
          className={cn('h-full w-full object-cover transition-opacity duration-500', estado === 'ok' ? 'opacity-100' : 'opacity-0')}
        />
      )}
    </div>
  )
}
