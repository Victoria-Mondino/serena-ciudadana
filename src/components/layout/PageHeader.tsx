import { useEffect, type ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { IconButton } from '@/components/ui'
import { HeaderActions } from './HeaderActions'
import { cn } from '@/lib/cn'
import { municipio } from '@/config/municipio'

/** Encabezado fijo de cada sección (en celular se vuelve translúcido al hacer scroll) */
export function PageHeader({
  title,
  subtitle,
  back,
  actions,
  className,
}: {
  title: string
  subtitle?: ReactNode
  back?: boolean | string
  actions?: ReactNode
  className?: string
}) {
  const navigate = useNavigate()
  useEffect(() => {
    document.title = `${title} · ${municipio.nombreApp}`
  }, [title])
  return (
    <header className={cn('safe-top sticky top-0 z-30 print:hidden border-b border-line/60 bg-bg/80 backdrop-blur-xl lg:static lg:border-0 lg:bg-transparent lg:backdrop-blur-none', className)}>
      <div className="mx-auto flex min-h-[64px] max-w-6xl items-center gap-2 px-4 py-2 sm:px-6 lg:min-h-[88px] lg:px-10 lg:pt-6">
        {back && (
          <IconButton
            label="Volver"
            className="-ml-2"
            onClick={() => (typeof back === 'string' ? navigate(back) : window.history.length > 1 ? navigate(-1) : navigate('/'))}
          >
            <ArrowLeft className="h-5 w-5" />
          </IconButton>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold tracking-tight text-ink lg:text-3xl">{title}</h1>
          {subtitle && <p className="truncate text-sm text-muted lg:mt-1 lg:text-base">{subtitle}</p>}
        </div>
        {actions}
        <div className="lg:hidden">
          <HeaderActions />
        </div>
      </div>
    </header>
  )
}
