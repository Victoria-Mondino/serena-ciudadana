import { useEffect, type ReactNode } from 'react'
import { municipio } from '@/config/municipio'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { IconButton } from '@/components/ui'
import { Logo } from '@/components/layout/Logo'
import { HeaderActions } from '@/components/layout/HeaderActions'

const beneficios = ['Consultá y pagá tus tasas y patentes', 'Sacá y reprogramá turnos sin hacer fila', 'Seguí tus reclamos paso a paso', 'Recibí avisos de vencimientos']

/** Marco común de Ingresar y Registro: panel institucional + formulario */
export function AuthLayout({ titulo, subtitulo, children, volver }: { titulo: string; subtitulo: string; children: ReactNode; volver?: boolean }) {
  const navigate = useNavigate()
  useEffect(() => {
    document.title = `${titulo} · ${municipio.nombreApp}`
  }, [titulo])
  return (
    <div className="mx-auto max-w-5xl lg:px-10 lg:py-10">
      <div className="lg:grid lg:grid-cols-[1fr_1.15fr] lg:overflow-hidden lg:rounded-[2rem] lg:border lg:border-line lg:bg-surface lg:shadow-lift">
        {/* Panel institucional */}
        <div className="relative isolate overflow-hidden bg-brand-950 px-4 pb-20 pt-3 text-white sm:px-6 lg:flex lg:flex-col lg:p-10">
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-700 via-brand-900 to-brand-950" aria-hidden />
          <div className="absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-celeste-400/25 blur-3xl" aria-hidden />
          <svg className="absolute inset-x-0 bottom-0 -z-10 h-28 w-full text-white" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden>
            <path d="M0 80 C 90 40 170 40 250 70 S 420 110 600 60 V120 H0Z" fill="currentColor" fillOpacity="0.06" />
          </svg>

          <div className="safe-top flex items-center justify-between lg:hidden">
            {volver ? (
              <IconButton label="Volver" variant="glass" onClick={() => navigate(-1)}>
                <ArrowLeft className="h-5 w-5" />
              </IconButton>
            ) : (
              <Logo tono="blanco" />
            )}
            <HeaderActions variant="glass" />
          </div>
          <Logo tono="blanco" className="hidden lg:inline-flex" />

          <div className="mt-7 lg:mt-12">
            <h1 className="text-balance text-[1.75rem] font-extrabold leading-tight tracking-tight lg:text-4xl">{titulo}</h1>
            <p className="mt-2 text-base text-white/80">{subtitulo}</p>
          </div>

          <ul className="mt-auto hidden space-y-3 pt-10 lg:block">
            {beneficios.map((b) => (
              <li key={b} className="flex items-center gap-3 text-sm font-medium text-white/90">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-celeste-300" aria-hidden />
                {b}
              </li>
            ))}
          </ul>
        </div>

        {/* Formulario */}
        <div className="relative z-10 -mt-12 px-4 sm:px-6 lg:mt-0 lg:p-10">
          <div className="rounded-3xl border border-line/80 bg-surface p-5 shadow-card sm:p-7 lg:rounded-none lg:border-0 lg:p-0 lg:shadow-none">{children}</div>
        </div>
      </div>
    </div>
  )
}
