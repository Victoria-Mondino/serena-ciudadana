import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, LogIn, Search, SearchX } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, ButtonLink, Card, Input, Segmented } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { municipio } from '@/config/municipio'
import { consultarDeudaPublica, type ResultadoConsulta } from '@/services/deudas'

type Tipo = 'partida' | 'dominio'

export default function Consulta() {
  const { usuario } = useAuth()
  const [tipo, setTipo] = useState<Tipo>('partida')
  const [valor, setValor] = useState('')
  const [error, setError] = useState<string>()
  const [cargando, setCargando] = useState(false)
  const [resultado, setResultado] = useState<ResultadoConsulta | null>(null)

  const consultar = async (e: FormEvent) => {
    e.preventDefault()
    if (valor.trim().length < 5) {
      setError(tipo === 'partida' ? 'Ingresá el número de partida completo (ej.: 23-0145-7).' : 'Ingresá el dominio completo (ej.: AE 384 KZ).')
      return
    }
    setError(undefined)
    setCargando(true)
    setResultado(null)
    try {
      setResultado(await consultarDeudaPublica(tipo, valor))
    } finally {
      setCargando(false)
    }
  }

  return (
    <>
      <PageHeader title="Consulta rápida de deuda" subtitle="Sin ingresar a tu cuenta" back />
      <div className="mx-auto max-w-2xl space-y-5 px-4 pb-6 pt-4 sm:px-6 lg:pt-0">
        <Card>
          <p className="text-sm text-muted">Averiguá si un inmueble o vehículo registra deuda vencida. Por privacidad, no mostramos montos ni datos del titular.</p>
          <form onSubmit={consultar} noValidate className="mt-5 space-y-4">
            <Segmented
              label="Tipo de consulta"
              value={tipo}
              onChange={(v) => {
                setTipo(v)
                setValor('')
                setResultado(null)
                setError(undefined)
              }}
              options={[
                { value: 'partida', label: 'Inmueble' },
                { value: 'dominio', label: 'Vehículo' },
              ]}
            />
            <Input
              label={tipo === 'partida' ? 'Número de partida' : 'Dominio'}
              placeholder={tipo === 'partida' ? '23-0145-7' : 'AE 384 KZ'}
              value={valor}
              onChange={(e) => {
                setValor(tipo === 'dominio' ? e.target.value.toUpperCase() : e.target.value)
                setError(undefined)
              }}
              error={error}
              hint={tipo === 'partida' ? 'Figura en la boleta de la Tasa General de Inmuebles.' : 'Tal como figura en la cédula del vehículo.'}
              className={tipo === 'dominio' ? 'uppercase tracking-wider' : ''}
            />
            <Button type="submit" size="lg" fullWidth loading={cargando} leftIcon={<Search className="h-5 w-5" />}>
              Consultar
            </Button>
          </form>
          {municipio.modoDemo && <p className="mt-3 text-center text-xs text-subtle">Para probar: partida 23-0145-7 o 23-0500-1 · dominio AC555XY u OKL123</p>}
        </Card>

        <AnimatePresence mode="wait">
          {resultado && (
            <motion.div key={JSON.stringify(resultado)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} aria-live="polite">
              {!resultado.encontrado ? (
                <Card className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-surface-2 text-muted">
                    <SearchX className="h-6 w-6" aria-hidden />
                  </span>
                  <div>
                    <p className="font-bold text-ink">No encontramos {tipo === 'partida' ? 'esa partida' : 'ese dominio'}</p>
                    <p className="mt-1 text-sm text-muted">Revisá que esté bien escrito. Si el problema sigue, acercate a Rentas de lunes a viernes de 7:30 a 13.</p>
                  </div>
                </Card>
              ) : resultado.tieneDeuda ? (
                <Card className="border-red-200 bg-red-50/60 dark:border-red-500/30 dark:bg-red-500/10">
                  <div className="flex items-start gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-300">
                      <AlertTriangle className="h-6 w-6" aria-hidden />
                    </span>
                    <div>
                      <p className="font-bold text-ink">{resultado.referencia} registra deuda vencida</p>
                      <p className="mt-1 text-sm text-muted">Para ver el detalle, pagar o adherir a un plan de pagos, ingresá con el DNI del titular.</p>
                    </div>
                  </div>
                  <ButtonLink to={usuario ? '/deudas' : '/cuenta?volver=/deudas'} className="mt-4" fullWidth leftIcon={<LogIn className="h-4 w-4" />}>
                    {usuario ? 'Ver mis deudas' : 'Ingresar para ver el detalle'}
                  </ButtonLink>
                </Card>
              ) : (
                <Card className="border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                  <div className="flex items-start gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                      <CheckCircle2 className="h-6 w-6" aria-hidden />
                    </span>
                    <div>
                      <p className="font-bold text-ink">{resultado.referencia} no registra deuda vencida</p>
                      <p className="mt-1 text-sm text-muted">Puede haber cuotas por vencer. La información se actualiza todos los días.</p>
                    </div>
                  </div>
                </Card>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
