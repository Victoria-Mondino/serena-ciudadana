import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Clock, Info, MapPin, Video } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge, Card, EmptyState, Segmented } from '@/components/ui'
import { LivePlayer } from '@/components/camara/LivePlayer'
import { MiniaturaCamara } from '@/components/camara/MiniaturaCamara'
import { useCamaraConRespaldo } from '@/hooks/useCamaraConRespaldo'
import { getCamarasPendientes } from '@/services/camaras'
import type { RegionCamara } from '@/config/camaras'
import { municipio } from '@/config/municipio'

const REGIONES: RegionCamara[] = ['Córdoba', 'Buenos Aires', 'Litoral', 'Patagonia', 'Tierra del Fuego', 'Todo el país']

export default function Camara() {
  const [params, setParams] = useSearchParams()
  const { camara, lista, elegir, onFalla, aviso } = useCamaraConRespaldo(params.get('cam'))
  const [region, setRegion] = useState<'Todas' | RegionCamara>('Todas')
  const pendientes = getCamarasPendientes()

  const visibles = useMemo(() => lista.filter((c) => region === 'Todas' || c.region === region), [lista, region])
  const regionesConCamaras = REGIONES.filter((r) => lista.some((c) => c.region === r))

  const ver = (id: string) => {
    elegir(id)
    setParams({ cam: id }, { replace: true })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <PageHeader title="Cámaras en vivo" subtitle={`${lista.length} cámaras de Argentina en tiempo real`} back />
      <div className="mx-auto max-w-6xl space-y-6 px-4 pb-6 pt-4 sm:px-6 lg:px-10 lg:pt-0">
        {!camara ? (
          <Card padding="none">
            <EmptyState icon={<Video className="h-7 w-7" />} title="No hay cámaras disponibles" description="Volvé a intentar en unos minutos." />
          </Card>
        ) : (
          <Card padding="none" className="overflow-hidden">
            <div>
              <LivePlayer key={camara.id} camara={camara} onFalla={onFalla} />
              <div className="flex flex-col gap-2 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={camara.tipo === 'oficial' ? 'success' : 'info'}>{camara.tipo === 'oficial' ? 'Cámara oficial' : 'Cámara pública'}</Badge>
                  <span className="text-xs font-semibold text-subtle">{camara.region}</span>
                </div>
                <h2 className="text-xl font-extrabold leading-tight text-ink">{camara.nombre}</h2>
                <p className="flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden /> {camara.ubicacion}
                </p>
                {camara.descripcion && <p className="text-sm text-muted">{camara.descripcion}</p>}
                {camara.fuente && <p className="mt-auto text-xs text-subtle">Transmisión de {camara.fuente} en YouTube</p>}
                <AnimatePresence>
                  {aviso && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="status" className="flex gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
                      <Info className="mt-px h-4 w-4 shrink-0" aria-hidden /> {aviso}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </Card>
        )}

        <section aria-labelledby="todas-camaras" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="todas-camaras" className="text-lg font-bold text-ink">
              Todas las cámaras
            </h2>
          </div>
          <Segmented
            label="Filtrar por región"
            scrollable
            value={region}
            onChange={setRegion}
            options={[{ value: 'Todas' as const, label: 'Todas', count: lista.length }, ...regionesConCamaras.map((r) => ({ value: r, label: r, count: lista.filter((c) => c.region === r).length }))]}
          />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {pendientes.map((c) => (
              <li key={c.id}>
                <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface-2/60 p-3 text-center">
                  <div>
                    <Clock className="mx-auto h-5 w-5 text-subtle" aria-hidden />
                    <p className="mt-1 text-sm font-bold text-ink">{c.nombre}</p>
                    <p className="text-xs text-muted">Cámara oficial · próximamente</p>
                  </div>
                </div>
              </li>
            ))}
            {visibles.map((c) => (
              <li key={c.id}>
                <MiniaturaCamara camara={c} activa={c.id === camara?.id} onClick={() => ver(c.id)} />
              </li>
            ))}
          </ul>
          <p className="text-xs text-subtle">
            Las cámaras públicas son transmisiones de terceros en YouTube. Si alguna deja de transmitir, la app pasa sola a otra. Cuando esté instalada la cámara oficial de {municipio.nombre}, va a aparecer primera.
          </p>
        </section>
      </div>
    </>
  )
}
