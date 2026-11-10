import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Building2, Check, CheckCircle2, ChevronDown, Copy, CreditCard, Lock, QrCode, ShieldCheck, XCircle } from 'lucide-react'
import { Button, Input, Modal, Spinner } from '@/components/ui'
import { useToast } from '@/context/ToastContext'
import { pagar, type Cuota, type MedioPago, type Pago } from '@/services/deudas'
import { formatMoney } from '@/lib/format'
import { soloDigitos } from '@/lib/validacion'
import { cn } from '@/lib/cn'
import { municipio } from '@/config/municipio'
import { QrSimulado } from './QrSimulado'

type Paso = 'medio' | 'datos' | 'procesando' | 'ok' | 'error'

const medios: { id: MedioPago; titulo: string; detalle: string; icon: typeof CreditCard }[] = [
  { id: 'tarjeta', titulo: 'Tarjeta de crédito o débito', detalle: 'Visa, Mastercard, Cabal, Naranja', icon: CreditCard },
  { id: 'transferencia', titulo: 'Transferencia bancaria', detalle: 'Desde tu home banking o billetera', icon: Building2 },
  { id: 'qr', titulo: 'Código QR', detalle: 'Escaneá con la app de tu banco o billetera', icon: QrCode },
]

const TITULOS: Record<Paso, string> = {
  medio: 'Pagar cuotas',
  datos: 'Datos del pago',
  procesando: 'Procesando el pago',
  ok: 'Pago aprobado',
  error: 'No pudimos procesar el pago',
}

export function PagoModal({ cuotas, dni, onClose, onPagado }: { cuotas: Cuota[] | null; dni: string; onClose: () => void; onPagado: () => void }) {
  const navigate = useNavigate()
  const [paso, setPaso] = useState<Paso>('medio')
  const [medio, setMedio] = useState<MedioPago>('tarjeta')
  const [pago, setPago] = useState<Pago | null>(null)
  const [error, setError] = useState('')
  const [verDetalle, setVerDetalle] = useState(false)
  const total = (cuotas ?? []).reduce((a, c) => a + c.total, 0)
  const recargos = (cuotas ?? []).reduce((a, c) => a + c.recargo, 0)

  useEffect(() => {
    if (cuotas) {
      setPaso('medio')
      setPago(null)
      setError('')
      setVerDetalle(false)
    }
  }, [cuotas])

  const cerrar = () => {
    if (paso === 'procesando') return
    if (paso === 'ok') onPagado()
    onClose()
  }

  const procesar = async (detalle: string) => {
    if (!cuotas) return
    setPaso('procesando')
    try {
      const p = await pagar(dni, cuotas, medio, detalle)
      setPago(p)
      setPaso('ok')
    } catch (e) {
      setError((e as Error).message)
      setPaso('error')
    }
  }

  return (
    <Modal open={!!cuotas} onClose={cerrar} title={TITULOS[paso]} hideTitle={paso === 'ok' || paso === 'procesando' || paso === 'error'} size="md">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={paso} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }}>
          {paso === 'medio' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-line bg-surface-2/50 p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm text-muted">
                    {cuotas?.length} cuota{(cuotas?.length ?? 0) > 1 ? 's' : ''}
                    {recargos > 0 && <> · incluye {formatMoney(recargos)} de recargo</>}
                  </p>
                  <p className="tabular text-2xl font-extrabold text-ink">{formatMoney(total)}</p>
                </div>
                <button type="button" onClick={() => setVerDetalle((v) => !v)} aria-expanded={verDetalle} className="mt-2 flex min-h-[36px] items-center gap-1 text-sm font-semibold text-primary-ink">
                  {verDetalle ? 'Ocultar detalle' : 'Ver detalle'} <ChevronDown className={cn('h-4 w-4 transition-transform', verDetalle && 'rotate-180')} aria-hidden />
                </button>
                {verDetalle && (
                  <ul className="mt-2 max-h-48 space-y-2 overflow-y-auto border-t border-line pt-3 text-sm">
                    {cuotas?.map((c) => (
                      <li key={c.id} className="flex justify-between gap-3">
                        <span className="min-w-0 truncate text-muted">{c.periodo}</span>
                        <span className="tabular shrink-0 font-semibold text-ink">{formatMoney(c.total)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <fieldset>
                <legend className="mb-2 text-sm font-bold text-ink">¿Cómo querés pagar?</legend>
                <div className="space-y-2" role="radiogroup">
                  {medios.map(({ id, titulo, detalle, icon: Icon }) => {
                    const activo = medio === id
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={activo}
                        onClick={() => setMedio(id)}
                        className={cn(
                          'flex min-h-[64px] w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors',
                          activo ? 'border-primary bg-primary-soft/60 ring-1 ring-primary' : 'border-line bg-surface hover:bg-surface-2',
                        )}
                      >
                        <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', activo ? 'bg-primary text-primary-fg' : 'bg-surface-2 text-muted')}>
                          <Icon className="h-5 w-5" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold text-ink">{titulo}</span>
                          <span className="block text-xs text-muted">{detalle}</span>
                        </span>
                        <span className={cn('grid h-5 w-5 place-items-center rounded-full border-2', activo ? 'border-primary bg-primary' : 'border-line')} aria-hidden>
                          {activo && <Check className="h-3 w-3 text-white" strokeWidth={4} />}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              <Button fullWidth size="lg" onClick={() => setPaso('datos')}>
                Continuar
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-xs text-subtle">
                <ShieldCheck className="h-4 w-4" aria-hidden /> Pago seguro{municipio.modoDemo && ' · simulación, no se realiza ningún cobro'}
              </p>
            </div>
          )}

          {paso === 'datos' && (
            <div>
              <button type="button" onClick={() => setPaso('medio')} className="-ml-1 mb-3 flex min-h-[40px] items-center gap-1 text-sm font-semibold text-primary-ink">
                <ArrowLeft className="h-4 w-4" aria-hidden /> Cambiar medio de pago
              </button>
              {medio === 'tarjeta' && <FormTarjeta total={total} onPagar={procesar} />}
              {medio === 'transferencia' && <DatosTransferencia total={total} onPagar={() => procesar('Transferencia bancaria')} />}
              {medio === 'qr' && <PagoQr total={total} onPagar={() => procesar('Billetera virtual (QR)')} />}
            </div>
          )}

          {paso === 'procesando' && (
            <div className="flex flex-col items-center py-10 text-center" role="status">
              <Spinner className="h-10 w-10 text-primary-ink" />
              <p className="mt-5 text-lg font-bold text-ink">Procesando el pago…</p>
              <p className="mt-1 text-sm text-muted">No cierres esta ventana.</p>
            </div>
          )}

          {paso === 'ok' && pago && (
            <div className="flex flex-col items-center py-4 text-center">
              <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 16 }}
                className="grid h-20 w-20 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
              >
                <CheckCircle2 className="h-11 w-11" aria-hidden />
              </motion.span>
              <h2 className="mt-5 text-2xl font-extrabold text-ink">¡Pago aprobado!</h2>
              <p className="tabular mt-1 text-3xl font-extrabold text-ink">{formatMoney(pago.total)}</p>
              <p className="mt-2 text-sm text-muted">
                Comprobante <span className="font-bold text-ink">{pago.numero}</span>
              </p>
              <p className="mt-1 text-xs text-subtle">Puede demorar hasta 48 h hábiles en verse reflejado en el padrón.</p>
              <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row">
                <Button variant="outline" fullWidth onClick={cerrar}>
                  Listo
                </Button>
                <Button
                  fullWidth
                  onClick={() => {
                    onPagado()
                    onClose()
                    navigate(`/deudas/comprobante/${pago.id}`)
                  }}
                >
                  Ver comprobante
                </Button>
              </div>
            </div>
          )}

          {paso === 'error' && (
            <div className="flex flex-col items-center py-4 text-center" role="alert">
              <span className="grid h-20 w-20 place-items-center rounded-full bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400">
                <XCircle className="h-11 w-11" aria-hidden />
              </span>
              <h2 className="mt-5 text-xl font-extrabold text-ink">El pago no se realizó</h2>
              <p className="mt-2 max-w-sm text-sm text-muted">{error}</p>
              <p className="mt-1 text-xs text-subtle">No se debitó ningún importe.</p>
              <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row">
                <Button variant="outline" fullWidth onClick={() => setPaso('medio')}>
                  Cambiar medio
                </Button>
                <Button fullWidth onClick={() => setPaso('datos')}>
                  Intentar de nuevo
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </Modal>
  )
}

// ---------- Tarjeta ----------

function luhn(num: string) {
  let suma = 0
  let doble = false
  for (let i = num.length - 1; i >= 0; i--) {
    let d = Number(num[i])
    if (doble) {
      d *= 2
      if (d > 9) d -= 9
    }
    suma += d
    doble = !doble
  }
  return suma % 10 === 0
}

function marca(num: string) {
  if (/^4/.test(num)) return 'Visa'
  if (/^5[1-5]/.test(num)) return 'Mastercard'
  if (/^3[47]/.test(num)) return 'American Express'
  if (/^589562/.test(num)) return 'Naranja'
  if (/^60/.test(num)) return 'Cabal'
  return 'Tarjeta'
}

function FormTarjeta({ total, onPagar }: { total: number; onPagar: (detalle: string) => void }) {
  const [numero, setNumero] = useState('')
  const [nombre, setNombre] = useState('')
  const [venc, setVenc] = useState('')
  const [cvv, setCvv] = useState('')
  const [errores, setErrores] = useState<Record<string, string | undefined>>({})
  const digitos = soloDigitos(numero)

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    const [mm, aa] = venc.split('/').map(Number)
    const ahora = new Date()
    const vencida = !mm || !aa || mm < 1 || mm > 12 || 2000 + aa < ahora.getFullYear() || (2000 + aa === ahora.getFullYear() && mm < ahora.getMonth() + 1)
    const errs = {
      numero: digitos.length < 15 || !luhn(digitos) ? 'Revisá el número de la tarjeta.' : undefined,
      nombre: nombre.trim().length < 3 ? 'Escribí el nombre como figura en la tarjeta.' : undefined,
      venc: vencida ? 'La fecha no es válida o la tarjeta está vencida.' : undefined,
      cvv: cvv.length < 3 ? 'Código de 3 o 4 números.' : undefined,
    }
    setErrores(errs)
    if (Object.values(errs).some(Boolean)) return
    onPagar(`${marca(digitos)} •••• ${digitos.slice(-4)}`)
  }

  const usarPrueba = (rechazo = false) => {
    setNumero(rechazo ? '4000 0000 0000 0002' : '4242 4242 4242 4242')
    setNombre('MARTINA GIMENEZ')
    setVenc('12/29')
    setCvv('123')
    setErrores({})
  }

  return (
    <form onSubmit={enviar} noValidate className="space-y-4">
      {/* Vista previa de la tarjeta */}
      <div className="relative aspect-[1.7] w-full max-w-xs overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-800 to-brand-950 p-5 text-white shadow-lift sm:mx-auto" aria-hidden>
        <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-celeste-400/30 blur-2xl" />
        <div className="flex items-center justify-between">
          <span className="h-7 w-10 rounded-md bg-gradient-to-br from-amber-200 to-amber-400" />
          <span className="text-sm font-bold">{marca(digitos)}</span>
        </div>
        <p className="tabular mt-6 text-lg font-bold tracking-[0.14em]">{(digitos.padEnd(16, '•').match(/.{1,4}/g) ?? []).join(' ')}</p>
        <div className="mt-3 flex justify-between text-xs uppercase">
          <span className="truncate">{nombre || 'Nombre y apellido'}</span>
          <span className="tabular">{venc || 'MM/AA'}</span>
        </div>
      </div>

      <Input
        label="Número de tarjeta"
        inputMode="numeric"
        autoComplete="cc-number"
        value={numero}
        onChange={(e) => setNumero((soloDigitos(e.target.value).slice(0, 16).match(/.{1,4}/g) ?? []).join(' '))}
        error={errores.numero}
        leftIcon={<CreditCard className="h-5 w-5" />}
      />
      <Input label="Nombre como figura en la tarjeta" autoComplete="cc-name" value={nombre} onChange={(e) => setNombre(e.target.value.toUpperCase())} error={errores.nombre} />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Vencimiento"
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM/AA"
          value={venc}
          onChange={(e) => {
            const d = soloDigitos(e.target.value).slice(0, 4)
            setVenc(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d)
          }}
          error={errores.venc}
        />
        <Input label="Código de seguridad" inputMode="numeric" autoComplete="cc-csc" type="password" value={cvv} onChange={(e) => setCvv(soloDigitos(e.target.value).slice(0, 4))} error={errores.cvv} />
      </div>

      {municipio.modoDemo && (
      <div className="rounded-2xl border border-dashed border-accent/50 bg-accent-soft/40 p-3 text-xs text-ink">
        <p>
          <span className="font-bold">Simulación:</span> no ingreses datos reales.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={() => usarPrueba()} className="min-h-[36px] rounded-lg bg-surface px-3 font-bold text-accent-ink ring-1 ring-accent/30">
            Tarjeta de prueba
          </button>
          <button type="button" onClick={() => usarPrueba(true)} className="min-h-[36px] rounded-lg bg-surface px-3 font-bold text-red-700 ring-1 ring-red-300 dark:text-red-300 dark:ring-red-500/40">
            Probar un rechazo
          </button>
        </div>
      </div>
      )}

      <Button type="submit" size="lg" fullWidth leftIcon={<Lock className="h-4 w-4" />}>
        Pagar {formatMoney(total)}
      </Button>
    </form>
  )
}

// ---------- Transferencia ----------

function DatosTransferencia({ total, onPagar }: { total: number; onPagar: () => void }) {
  const toast = useToast()
  const filas = [
    { label: 'Alias', valor: 'VILLASERENA.TASAS', copiar: true },
    { label: 'CBU', valor: '0200333101000040012345', copiar: true },
    { label: 'Titular', valor: 'Municipalidad de Villa Serena' },
    { label: 'CUIT', valor: '30-99912345-6' },
    { label: 'Importe exacto', valor: formatMoney(total), copiar: true },
  ]
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">Transferí el importe exacto desde tu banco o billetera. Se acredita automáticamente en pocos minutos.</p>
      <dl className="divide-y divide-line rounded-2xl border border-line">
        {filas.map((f) => (
          <div key={f.label} className="flex items-center gap-3 px-4 py-3">
            <dt className="w-28 shrink-0 text-xs text-muted">{f.label}</dt>
            <dd className="tabular min-w-0 flex-1 break-all text-sm font-bold text-ink">{f.valor}</dd>
            {f.copiar && (
              <button
                type="button"
                aria-label={`Copiar ${f.label}`}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(f.valor)
                    toast({ title: `${f.label} copiado` })
                  } catch {
                    toast({ tone: 'error', title: 'No pudimos copiar' })
                  }
                }}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink"
              >
                <Copy className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </dl>
      <Button size="lg" fullWidth onClick={onPagar}>
        Ya hice la transferencia
      </Button>
    </div>
  )
}

// ---------- QR ----------

function PagoQr({ total, onPagar }: { total: number; onPagar: () => void }) {
  const [restante, setRestante] = useState(600)
  useEffect(() => {
    const id = window.setInterval(() => setRestante((s) => Math.max(0, s - 1)), 1000)
    return () => window.clearInterval(id)
  }, [])
  const mm = String(Math.floor(restante / 60)).padStart(2, '0')
  const ss = String(restante % 60).padStart(2, '0')
  return (
    <div className="flex flex-col items-center text-center">
      <div className="rounded-3xl border border-line bg-white p-4 shadow-card">
        <QrSimulado valor={`villaserena-${total}-${Date.now() >> 16}`} size={200} />
      </div>
      <p className="tabular mt-4 text-2xl font-extrabold text-ink">{formatMoney(total)}</p>
      <p className="mt-1 text-sm text-muted">Escaneá el código con la app de tu banco o billetera virtual.</p>
      <p className="tabular mt-2 text-xs font-semibold text-subtle" aria-live="off">
        El código vence en {mm}:{ss}
      </p>
      <Button size="lg" fullWidth className="mt-5" onClick={onPagar} disabled={restante === 0}>
        Simular pago con QR
      </Button>
    </div>
  )
}
