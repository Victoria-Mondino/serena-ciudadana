import { Link } from 'react-router-dom'
import { Building2, ChevronRight, CreditCard, QrCode, Receipt } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ButtonLink, Card, EmptyState, ErrorState, Skeleton } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useAsync } from '@/hooks/useAsync'
import { getPagos, type Pago } from '@/services/deudas'
import { capitalize, formatDate, formatMoney } from '@/lib/format'

const iconos = { tarjeta: CreditCard, transferencia: Building2, qr: QrCode }

export default function Historial() {
  const { usuario } = useAuth()
  const { data, status, retry } = useAsync(() => getPagos(usuario!.dni), [usuario!.dni])

  const grupos = (data ?? []).reduce<{ mes: string; pagos: Pago[] }[]>((acc, p) => {
    const mes = capitalize(formatDate(new Date(p.fecha), { month: 'long', year: 'numeric' }))
    const g = acc.find((x) => x.mes === mes)
    if (g) g.pagos.push(p)
    else acc.push({ mes, pagos: [p] })
    return acc
  }, [])
  const totalAnio = (data ?? []).filter((p) => p.fecha.startsWith(String(new Date().getFullYear()))).reduce((a, p) => a + p.total, 0)

  return (
    <>
      <PageHeader title="Historial de pagos" back="/deudas" />
      <div className="mx-auto max-w-3xl space-y-5 px-4 pb-6 pt-4 sm:px-6 lg:pt-0">
        {status === 'error' ? (
          <Card padding="none">
            <ErrorState onRetry={retry} />
          </Card>
        ) : !data ? (
          <div className="space-y-3">
            <Skeleton className="h-24" rounded="rounded-3xl" />
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16" rounded="rounded-2xl" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <Card padding="none">
            <EmptyState
              icon={<Receipt className="h-7 w-7" />}
              title="Todavía no hiciste pagos"
              description="Cuando pagues una tasa o patente, el comprobante va a quedar guardado acá."
              action={<ButtonLink to="/deudas">Ver mis deudas</ButtonLink>}
            />
          </Card>
        ) : (
          <>
            <Card className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted">Pagado en {new Date().getFullYear()}</p>
                <p className="tabular text-2xl font-extrabold text-ink">{formatMoney(totalAnio)}</p>
              </div>
              <p className="text-right text-sm text-muted">
                <span className="block text-2xl font-extrabold text-ink">{data.length}</span>
                comprobantes
              </p>
            </Card>

            {grupos.map((g) => (
              <section key={g.mes} aria-label={g.mes}>
                <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-subtle">{g.mes}</h2>
                <Card padding="none" className="overflow-hidden">
                  <ul className="divide-y divide-line">
                    {g.pagos.map((p) => {
                      const Icon = iconos[p.medio]
                      const extra = p.items.length - 1
                      return (
                        <li key={p.id}>
                          <Link to={`/deudas/comprobante/${p.id}`} className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-surface-2/60 sm:px-5">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                              <Icon className="h-5 w-5" aria-hidden />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-bold text-ink">
                                {p.items[0]?.concepto}
                                {extra > 0 && <span className="font-semibold text-muted"> y {extra} más</span>}
                              </span>
                              <span className="block truncate text-xs text-muted">
                                {formatDate(new Date(p.fecha), { day: 'numeric', month: 'short' }).replace('.', '')} · {p.numero}
                              </span>
                            </span>
                            <span className="tabular shrink-0 text-sm font-bold text-ink">{formatMoney(p.total)}</span>
                            <ChevronRight className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </Card>
              </section>
            ))}
          </>
        )}
      </div>
    </>
  )
}
