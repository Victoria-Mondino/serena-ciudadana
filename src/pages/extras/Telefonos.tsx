import { useMemo, useState } from 'react'
import { Ambulance, Baby, Clock, Copy, Flame, HeartHandshake, MapPin, Phone, Search, ShieldAlert, Siren, type LucideIcon } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, EmptyState, Input } from '@/components/ui'
import { useToast } from '@/context/ToastContext'
import data from '@/data/telefonos.json'

const iconos: Record<string, LucideIcon> = { policia: Siren, bomberos: Flame, ambulancia: Ambulance, defensa: ShieldAlert, genero: HeartHandshake, ninez: Baby }

const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** "03541 55-2210 opción 9" → "tel:03541552210" (las opciones se marcan después) */
const tel = (n: string) => `tel:${n.split(' opción')[0].replace(/\D/g, '')}`

export default function Telefonos() {
  const toast = useToast()
  const [q, setQ] = useState('')

  const grupos = useMemo(() => {
    const t = normalizar(q.trim())
    return data.grupos.map((g) => ({ ...g, items: g.items.filter((i) => !t || normalizar(`${i.nombre} ${i.direccion} ${g.titulo}`).includes(t)) })).filter((g) => g.items.length)
  }, [q])

  const copiar = async (n: string) => {
    try {
      await navigator.clipboard.writeText(n)
      toast({ title: 'Número copiado', description: n })
    } catch {
      toast({ tone: 'error', title: 'No pudimos copiar el número' })
    }
  }

  return (
    <>
      <PageHeader title="Teléfonos útiles" subtitle="Emergencias, municipio, salud y servicios" back />
      <div className="mx-auto max-w-5xl space-y-6 px-4 pb-6 pt-4 sm:px-6 lg:px-10 lg:pt-0">
        <section aria-labelledby="emergencias">
          <h2 id="emergencias" className="mb-3 flex items-center gap-2 text-lg font-bold text-ink">
            <span className="h-2 w-2 animate-live-pulse rounded-full bg-red-600" aria-hidden /> Emergencias
          </h2>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {data.emergencias.map((e) => {
              const Icon = iconos[e.icono] ?? Phone
              return (
                <li key={e.numero}>
                  <a
                    href={`tel:${e.numero}`}
                    aria-label={`Llamar a ${e.nombre}, ${e.numero}`}
                    className="flex h-full items-center gap-3 rounded-3xl border border-red-200 bg-red-50/70 p-4 transition-colors hover:bg-red-100 active:scale-[0.98] dark:border-red-500/25 dark:bg-red-500/10 dark:hover:bg-red-500/15"
                  >
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red-600 text-white shadow-md shadow-red-600/30">
                      <Icon className="h-6 w-6" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="tabular block text-2xl font-extrabold leading-none text-red-700 dark:text-red-300">{e.numero}</span>
                      <span className="mt-1 block text-sm font-bold leading-tight text-ink">{e.nombre}</span>
                      <span className="hidden text-xs text-muted sm:block">{e.detalle}</span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </section>

        <div className="space-y-4">
          <Input label="Buscar teléfono" hideLabel type="search" placeholder="Buscar: rentas, hospital, agua…" value={q} onChange={(e) => setQ(e.target.value)} leftIcon={<Search className="h-5 w-5" />} />

          {grupos.length === 0 ? (
            <Card padding="none">
              <EmptyState compact icon={<Phone className="h-7 w-7" />} title="No encontramos ese teléfono" description="Probá con otra palabra o llamá a Atención al Vecino: 0800-555-7373." />
            </Card>
          ) : (
            grupos.map((g) => (
              <section key={g.titulo} aria-label={g.titulo}>
                <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-subtle">{g.titulo}</h2>
                <Card padding="none" className="overflow-hidden">
                  <ul className="divide-y divide-line">
                    {g.items.map((i) => (
                      <li key={i.nombre} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-ink">{i.nombre}</p>
                          <p className="tabular text-sm font-semibold text-primary-ink">{i.telefono}</p>
                          <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" aria-hidden /> {i.horario}
                            </span>
                            {i.direccion && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5" aria-hidden /> {i.direccion}
                              </span>
                            )}
                          </p>
                        </div>
                        <button type="button" onClick={() => copiar(i.telefono)} aria-label={`Copiar el número de ${i.nombre}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink">
                          <Copy className="h-4 w-4" />
                        </button>
                        <a href={tel(i.telefono)} aria-label={`Llamar a ${i.nombre}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-700 text-white shadow-md shadow-emerald-700/25 hover:bg-emerald-800 active:scale-95">
                          <Phone className="h-5 w-5" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </Card>
              </section>
            ))
          )}
        </div>
      </div>
    </>
  )
}
