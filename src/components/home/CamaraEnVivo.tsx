import { ArrowRight, Info, MapPin } from 'lucide-react'
import { ButtonLink, Card } from '@/components/ui'
import { LivePlayer } from '@/components/camara/LivePlayer'
import { getCamarasActivas } from '@/services/camaras'
import { municipio } from '@/config/municipio'

export function CamaraEnVivo() {
  const camaras = getCamarasActivas()
  const camara = camaras[0]
  if (!camara) return null

  return (
    <section aria-labelledby="camara-titulo">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="camara-titulo" className="text-lg font-bold text-ink">
          Cámara en vivo
        </h2>
        <ButtonLink to="/camara" variant="ghost" size="sm" className="-mr-3 text-primary-ink" rightIcon={<ArrowRight className="h-4 w-4" />}>
          {camaras.length > 1 ? `Ver las ${camaras.length}` : 'Pantalla completa'}
        </ButtonLink>
      </div>
      <Card padding="none" className="overflow-hidden">
        <LivePlayer camara={camara} lazy />
        <div className="flex items-start gap-3 p-4 sm:p-5">
          <div className="min-w-0 flex-1">
            <p className="font-bold text-ink">{camara.nombre}</p>
            <p className="mt-0.5 flex items-center gap-1 text-sm text-muted">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {camara.ubicacion}
            </p>
          </div>
        </div>
        {camara.tipo === 'temporal' && (
          <p className="flex gap-2 border-t border-line bg-amber-50/60 px-4 py-3 text-xs text-amber-900 dark:bg-amber-500/10 dark:text-amber-200 sm:px-5">
            <Info className="mt-px h-4 w-4 shrink-0" aria-hidden />
            Mientras instalamos la cámara oficial de {municipio.nombre}, mostramos una cámara pública de otra ciudad.
          </p>
        )}
      </Card>
    </section>
  )
}
