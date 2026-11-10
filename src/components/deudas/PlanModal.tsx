import { useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarCheck2, Check } from 'lucide-react'
import { Button, Checkbox, Modal } from '@/components/ui'
import { useToast } from '@/context/ToastContext'
import { adherirPlan, ANTICIPO_PLAN, simularPlan, TASA_PLAN_MENSUAL, type Cuota, type PlanPagos } from '@/services/deudas'
import { formatDate, formatMoney } from '@/lib/format'
import { cn } from '@/lib/cn'

const OPCIONES = [3, 6, 12]

export function PlanModal({ open, onClose, dni, vencidas, onAdherido }: { open: boolean; onClose: () => void; dni: string; vencidas: Cuota[]; onAdherido: () => void }) {
  const toast = useToast()
  const [cantidad, setCantidad] = useState(6)
  const [acepto, setAcepto] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [plan, setPlan] = useState<PlanPagos | null>(null)
  const deuda = vencidas.reduce((a, c) => a + c.total, 0)
  const sim = simularPlan(deuda, cantidad)

  const cerrar = () => {
    if (plan) onAdherido()
    onClose()
    setTimeout(() => {
      setPlan(null)
      setAcepto(false)
    }, 300)
  }

  const adherir = async () => {
    setCargando(true)
    try {
      const p = await adherirPlan(dni, vencidas, cantidad)
      setPlan(p)
      toast({ title: 'Te adheriste al plan de pagos', description: `Plan ${p.numero}` })
    } finally {
      setCargando(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={cerrar}
      title={plan ? 'Plan de pagos confirmado' : 'Plan de pagos'}
      description={plan ? undefined : `Financiá tu deuda vencida de ${formatMoney(deuda)} (${vencidas.length} cuotas) en cuotas mensuales fijas.`}
      footer={
        plan ? (
          <Button onClick={cerrar}>Listo</Button>
        ) : (
          <>
            <Button variant="ghost" onClick={cerrar}>
              Cancelar
            </Button>
            <Button onClick={adherir} loading={cargando} disabled={!acepto}>
              Adherir al plan
            </Button>
          </>
        )
      }
    >
      {plan ? (
        <div className="flex flex-col items-center py-2 text-center">
          <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="grid h-16 w-16 place-items-center rounded-full bg-accent-soft text-accent-ink">
            <CalendarCheck2 className="h-8 w-8" aria-hidden />
          </motion.span>
          <p className="mt-4 text-lg font-extrabold text-ink">Plan {plan.numero}</p>
          <p className="mt-1 text-sm text-muted">
            {plan.cuotas} cuotas de <span className="font-bold text-ink">{formatMoney(plan.valorCuota)}</span>. La primera vence el {formatDate(plan.primerVencimiento, { day: 'numeric', month: 'long' })}.
          </p>
          <p className="mt-3 rounded-2xl bg-surface-2 px-4 py-3 text-sm text-muted">
            El anticipo de <span className="font-bold text-ink">{formatMoney(plan.anticipo)}</span> vence en 5 días. Las cuotas incluidas dejan de generar recargo.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Cantidad de cuotas">
            {OPCIONES.map((n) => {
              const s = simularPlan(deuda, n)
              const activo = n === cantidad
              return (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={activo}
                  onClick={() => setCantidad(n)}
                  className={cn('relative rounded-2xl border p-3 text-center transition-colors', activo ? 'border-primary bg-primary-soft/60 ring-1 ring-primary' : 'border-line hover:bg-surface-2')}
                >
                  {activo && (
                    <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-primary text-white" aria-hidden>
                      <Check className="h-3 w-3" strokeWidth={4} />
                    </span>
                  )}
                  <span className="block text-2xl font-extrabold text-ink">{n}</span>
                  <span className="block text-xs font-semibold text-muted">cuotas de</span>
                  <span className="tabular mt-1 block text-sm font-bold text-ink">{formatMoney(s.valorCuota, { decimals: false })}</span>
                </button>
              )
            })}
          </div>

          <dl className="divide-y divide-line rounded-2xl border border-line text-sm">
            {[
              ['Deuda vencida (con recargos)', formatMoney(sim.deuda)],
              [`Anticipo (${ANTICIPO_PLAN * 100}%)`, formatMoney(sim.anticipo)],
              ['Saldo a financiar', formatMoney(sim.saldo)],
              [`Interés (${(TASA_PLAN_MENSUAL * 100).toLocaleString('es-AR')}% mensual)`, formatMoney(sim.interes)],
              ['Total del plan', formatMoney(sim.totalFinanciado)],
              ['Primera cuota', formatDate(sim.primerVencimiento, { day: 'numeric', month: 'long', year: 'numeric' })],
            ].map(([k, v], i, arr) => (
              <div key={k} className={cn('flex justify-between gap-3 px-4 py-2.5', i === arr.length - 2 && 'font-bold')}>
                <dt className="text-muted">{k}</dt>
                <dd className="tabular text-right font-semibold text-ink">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="flex items-start gap-1">
            <Checkbox checked={acepto} onChange={setAcepto} label="Acepto las condiciones del plan de pagos" className="-ml-2.5 -mt-2.5" />
            <p className="text-sm text-muted">
              Acepto las condiciones del plan. Si se adeudan 3 cuotas consecutivas, el plan caduca y la deuda vuelve a generar recargos.
            </p>
          </div>
        </div>
      )}
    </Modal>
  )
}
