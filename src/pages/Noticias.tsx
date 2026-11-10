import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { SearchX, Search, X } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, Card, EmptyState, ErrorState, Input, Segmented, Select, Skeleton } from '@/components/ui'
import { NoticiaCard } from '@/components/noticias/NoticiaCard'
import { useAsync } from '@/hooks/useAsync'
import { useDebounced } from '@/hooks/useDebounced'
import { CATEGORIAS_NOTICIAS, getNoticias, type Noticia } from '@/services/noticias'
import { municipio } from '@/config/municipio'

const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

function coincide(n: Noticia, q: string) {
  if (!q) return true
  const texto = normalizar([n.titulo, n.bajada, n.zona, n.categoria, ...n.cuerpo].join(' '))
  return normalizar(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((palabra) => texto.includes(palabra))
}

export default function Noticias() {
  const [params, setParams] = useSearchParams()
  const categoria = params.get('categoria') ?? 'Todas'
  const zona = params.get('zona') ?? ''
  const q = params.get('q') ?? ''
  const qDebounced = useDebounced(q)
  const { data, status, retry } = useAsync(getNoticias)

  const actualizar = (clave: string, valor: string) => {
    const p = new URLSearchParams(params)
    if (valor && valor !== 'Todas') p.set(clave, valor)
    else p.delete(clave)
    setParams(p, { replace: true })
  }
  const limpiar = () => setParams({}, { replace: true })

  const zonas = useMemo(() => Array.from(new Set((data ?? []).map((n) => n.zona))).sort((a, b) => a.localeCompare(b, 'es')), [data])

  // Cantidad por categoría, respetando búsqueda y barrio
  const base = useMemo(() => (data ?? []).filter((n) => coincide(n, qDebounced) && (!zona || n.zona === zona)), [data, qDebounced, zona])
  const resultados = useMemo(() => base.filter((n) => categoria === 'Todas' || n.categoria === categoria), [base, categoria])

  const hayFiltros = categoria !== 'Todas' || !!zona || !!q
  const [principal, ...resto] = hayFiltros ? [undefined, ...resultados] : resultados

  return (
    <>
      <PageHeader title="Noticias" subtitle={`Lo que pasa en ${municipio.nombre}`} />
      <div className="mx-auto max-w-6xl px-4 pb-6 pt-4 sm:px-6 lg:px-10 lg:pt-0">
        {/* Buscador y filtros */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="min-w-0 flex-1">
              <Input
                label="Buscar noticias"
                hideLabel
                type="search"
                placeholder="Buscar noticias"
                value={q}
                onChange={(e) => actualizar('q', e.target.value)}
                leftIcon={<Search className="h-5 w-5" />}
                rightSlot={
                  q && (
                    <button type="button" onClick={() => actualizar('q', '')} aria-label="Borrar búsqueda" className="grid h-10 w-10 place-items-center rounded-lg text-subtle hover:text-ink">
                      <X className="h-4 w-4" />
                    </button>
                  )
                }
              />
            </div>
            <div className="w-[8.5rem] shrink-0 sm:w-52">
              <Select
                label="Barrio"
                hideLabel
                value={zona}
                onChange={(e) => actualizar('zona', e.target.value)}
                options={[{ value: '', label: 'Barrios' }, ...zonas.map((z) => ({ value: z, label: z }))]}
              />
            </div>
          </div>

          <Segmented
            label="Categorías"
            scrollable
            value={categoria}
            onChange={(v) => actualizar('categoria', v)}
            options={[
              { value: 'Todas', label: 'Todas', count: base.length },
              ...CATEGORIAS_NOTICIAS.map((c) => ({ value: c, label: c, count: base.filter((n) => n.categoria === c).length })),
            ]}
          />

          {data && hayFiltros && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted" aria-live="polite">
                {resultados.length === 1 ? '1 noticia' : `${resultados.length} noticias`}
                {zona && <> en {zona}</>}
              </p>
              <button type="button" onClick={limpiar} className="min-h-[44px] rounded-lg px-2 text-sm font-semibold text-primary-ink hover:underline">
                Limpiar filtros
              </button>
            </div>
          )}
        </div>

        {/* Resultados */}
        <div className="mt-5">
          {status === 'error' && !data ? (
            <Card padding="none">
              <ErrorState title="No pudimos cargar las noticias" onRetry={retry} />
            </Card>
          ) : !data ? (
            <div className="space-y-5">
              <Skeleton className="aspect-[16/10] w-full lg:aspect-[21/8]" rounded="rounded-3xl" />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-32 sm:h-72" rounded="rounded-3xl" />
                ))}
              </div>
            </div>
          ) : resultados.length === 0 ? (
            <Card padding="none">
              <EmptyState
                icon={<SearchX className="h-7 w-7" />}
                title="No encontramos noticias"
                description={q ? `No hay resultados para "${q}" con estos filtros. Probá con otras palabras.` : 'Todavía no hay noticias con estos filtros.'}
                action={
                  <Button variant="outline" onClick={limpiar}>
                    Ver todas las noticias
                  </Button>
                }
              />
            </Card>
          ) : (
            <div className="space-y-5">
              {principal && <NoticiaCard noticia={principal} variante="principal" />}

              {/* Celular: filas compactas */}
              <ul className="space-y-3 sm:hidden">
                <AnimatePresence initial={false} mode="popLayout">
                  {resto.map((n, i) => (
                    <motion.li key={n!.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.2 }}>
                      <NoticiaCard noticia={n!} variante="fila" eager={i < 3} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>

              {/* Tablet y escritorio: grilla */}
              <ul className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence initial={false} mode="popLayout">
                  {resto.map((n) => (
                    <motion.li key={n!.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.2 }}>
                      <NoticiaCard noticia={n!} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
