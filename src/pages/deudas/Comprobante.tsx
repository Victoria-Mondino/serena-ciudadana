import { useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Download, FileX } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Escudo } from '@/components/layout/Logo'
import { Button, ButtonLink, Card, EmptyState, Skeleton } from '@/components/ui'
import { QrSimulado } from '@/components/deudas/QrSimulado'
import { useAuth } from '@/context/AuthContext'
import { useAsync } from '@/hooks/useAsync'
import { getPago } from '@/services/deudas'
import { municipio } from '@/config/municipio'
import { formatMoney } from '@/lib/format'
import { formatDni } from '@/lib/validacion'

const fmtFechaHora = new Intl.DateTimeFormat('es-AR', {
  timeZone: municipio.zonaHoraria,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const nombreMedio = { tarjeta: 'Tarjeta', transferencia: 'Transferencia', qr: 'Código QR' }

export default function Comprobante() {
  const { id = '' } = useParams()
  const { usuario } = useAuth()
  const { data: pago, status } = useAsync(() => getPago(usuario!.dni, id), [id])

  return (
    <>
      <PageHeader title="Comprobante" back="/deudas/historial" />
      <div className="mx-auto max-w-2xl px-4 pb-8 pt-4 sm:px-6 lg:pt-0 print:max-w-none print:p-0">
        {status === 'cargando' ? (
          <Skeleton className="h-[32rem]" rounded="rounded-3xl" />
        ) : !pago ? (
          <Card padding="none">
            <EmptyState
              icon={<FileX className="h-7 w-7" />}
              title="No encontramos este comprobante"
              description="Puede que pertenezca a otra cuenta o que el enlace esté incompleto."
              action={
                <ButtonLink to="/deudas/historial" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Ver mis pagos
                </ButtonLink>
              }
            />
          </Card>
        ) : (
          <>
            <article className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card print:rounded-none print:border-0 print:shadow-none" aria-label={`Comprobante ${pago.numero}`}>
              <header className="flex items-center gap-3 border-b border-dashed border-line p-5 sm:p-7">
                <Escudo className="h-12 w-12 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-2xs font-bold uppercase tracking-[0.14em] text-muted">{municipio.nombreCompleto}</p>
                  <h1 className="text-xl font-extrabold text-ink">Comprobante de pago</h1>
                  <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 ring-1 ring-emerald-600/20 sm:hidden dark:bg-emerald-500/15 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Aprobado
                  </span>
                </div>
                <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 sm:inline-flex text-xs font-bold text-emerald-800 ring-1 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" aria-hidden /> Aprobado
                </span>
              </header>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-4 p-5 text-sm sm:grid-cols-3 sm:p-7">
                <Dato label="N° de comprobante" valor={pago.numero} />
                <Dato label="Fecha y hora" valor={`${fmtFechaHora.format(new Date(pago.fecha))} h`} />
                <Dato label="Medio de pago" valor={`${nombreMedio[pago.medio]} · ${pago.detalleMedio}`} />
                <Dato label="Contribuyente" valor={`${usuario!.nombre} ${usuario!.apellido}`} />
                <Dato label="DNI" valor={formatDni(pago.dni)} />
              </dl>

              <div className="px-5 sm:px-7">
                <table className="w-full text-sm">
                  <caption className="sr-only">Detalle de lo pagado</caption>
                  <thead>
                    <tr className="border-y border-line text-left text-xs uppercase tracking-wider text-muted">
                      <th scope="col" className="py-2.5 font-semibold">Concepto</th>
                      <th scope="col" className="py-2.5 text-right font-semibold">Importe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {pago.items.map((i) => (
                      <tr key={i.cuotaId}>
                        <td className="py-3 pr-3 align-top">
                          <p className="font-semibold text-ink">{i.concepto}</p>
                          <p className="text-xs text-muted">
                            {i.referencia} · {i.periodo}
                          </p>
                          {i.recargo > 0 && <p className="text-xs text-muted">Incluye recargo por mora de {formatMoney(i.recargo)}</p>}
                        </td>
                        <td className="tabular py-3 text-right align-top font-semibold text-ink">{formatMoney(i.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-ink/80">
                      <th scope="row" className="py-4 text-left text-base font-extrabold text-ink">
                        Total pagado
                      </th>
                      <td className="tabular py-4 text-right text-xl font-extrabold text-ink">{formatMoney(pago.total)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <footer className="flex items-center gap-4 border-t border-dashed border-line bg-surface-2/50 p-5 sm:p-7 print:bg-transparent">
                <QrSimulado valor={pago.codigoVerificacion} size={84} className="shrink-0 rounded-lg" />
                <div className="min-w-0 text-xs text-muted">
                  <p>
                    Código de verificación: <span className="tabular font-bold tracking-wider text-ink">{pago.codigoVerificacion}</span>
                  </p>
                  <p className="mt-1">Validá este comprobante en {municipio.contacto.web.replace('https://', '')}/validar. El pago puede demorar hasta 48 h hábiles en impactar en el padrón.</p>
                </div>
              </footer>
            </article>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row print:hidden">
              <Button fullWidth leftIcon={<Download className="h-4 w-4" />} onClick={() => window.print()}>
                Descargar PDF o imprimir
              </Button>
              <ButtonLink to="/deudas" variant="outline" fullWidth>
                Volver a mis deudas
              </ButtonLink>
            </div>
            <p className="mt-3 text-center text-xs text-subtle print:hidden">Para guardarlo como PDF, elegí "Guardar como PDF" en la ventana de impresión.</p>
          </>
        )}
      </div>
    </>
  )
}

function Dato({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 break-words font-bold text-ink">{valor}</dd>
    </div>
  )
}
