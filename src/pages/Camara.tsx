import { useState } from 'react'
import { Check, Clock, MapPin, Video } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge, Card, EmptyState } from '@/components/ui'
import { LivePlayer } from '@/components/camara/LivePlayer'
import { getCamarasActivas, getCamarasPendientes } from '@/services/camaras'
import { municipio } from '@/config/municipio'
import { cn } from '@/lib/cn'

export default function Camara() {
  const camaras = getCamarasActivas()
  const pendientes = getCamarasPendientes()
  const [id, setId] = useState(camaras[0]?.id)
  const actual = camaras.find((c) => c.id === id) ?? camaras[0]

  return (
    <>
      <PageHeader title="Cámara en vivo" subtitle={`${municipio.nombre} en tiempo real`} back />
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-10 lg:py-2">
        {!actual ? (
          <Card padding="none">
            <EmptyState icon={<Video className="h-7 w-7" />} title="No hay cámaras disponibles" description="Estamos trabajando para sumar cámaras de la ciudad. Volvé a visitarnos pronto." />
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-4">
              <Card padding="none" className="overflow-hidden">
                <LivePlayer camara={actual} />
                <div className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-ink">{actual.nombre}</h2>
                    {actual.tipo === 'temporal' ? <Badge tone="warning">Cámara provisoria</Badge> : <Badge tone="success">Oficial</Badge>}
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-sm text-muted">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden />
                    {actual.ubicacion}
                  </p>
                  {actual.descripcion && <p className="mt-3 text-sm text-muted">{actual.descripcion}</p>}
                </div>
              </Card>
              {actual.tipo === 'temporal' && (
                <p className="rounded-2xl border border-amber-300/60 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
                  Esta es una cámara pública de otra ciudad que usamos de forma provisoria. Cuando esté instalada la cámara oficial de {municipio.nombre}, la vas a ver acá automáticamente.
                </p>
              )}
            </div>

            <aside aria-labelledby="selector-camaras">
              <h2 id="selector-camaras" className="mb-3 text-sm font-bold uppercase tracking-wider text-subtle">
                Cámaras
              </h2>
              <ul className="space-y-2">
                {camaras.map((c) => {
                  const activa = c.id === actual.id
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => setId(c.id)}
                        aria-pressed={activa}
                        className={cn(
                          'flex min-h-[64px] w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors',
                          activa ? 'border-primary/40 bg-primary-soft' : 'border-line bg-surface hover:bg-surface-2',
                        )}
                      >
                        <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', activa ? 'bg-primary text-primary-fg' : 'bg-surface-2 text-muted')}>
                          {activa ? <Check className="h-5 w-5" /> : <Video className="h-5 w-5" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-ink">{c.nombre}</span>
                          <span className="block truncate text-xs text-muted">{c.ubicacion}</span>
                        </span>
                        <span className="flex items-center gap-1 text-2xs font-bold uppercase text-red-700 dark:text-red-400">
                          <span className="h-1.5 w-1.5 animate-live-pulse rounded-full bg-red-600 dark:bg-red-400" aria-hidden />
                          Vivo
                        </span>
                      </button>
                    </li>
                  )
                })}
                {pendientes.map((c) => (
                  <li key={c.id}>
                    <div className="flex min-h-[64px] items-center gap-3 rounded-2xl border border-dashed border-line p-3 opacity-80">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-subtle">
                        <Clock className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-ink">{c.nombre}</span>
                        <span className="block truncate text-xs text-muted">{c.ubicacion}</span>
                      </span>
                      <Badge size="sm">Próximamente</Badge>
                    </div>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        )}
      </div>
    </>
  )
}
