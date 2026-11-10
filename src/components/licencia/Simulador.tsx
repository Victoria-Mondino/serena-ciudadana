import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CalendarPlus, CheckCircle2, Clock, GraduationCap, ListChecks, RotateCcw, Timer, Trophy, XCircle } from 'lucide-react'
import { Button, ButtonLink, Card, Switch } from '@/components/ui'
import { armarExamen, EXAMEN, getIntentos, getMejorResultado, guardarResultado, type Pregunta } from '@/services/licencia'
import { cn } from '@/lib/cn'
import { SenalVial } from './SenalVial'

type Fase = 'inicio' | 'examen' | 'resultado'
const LETRAS = ['A', 'B', 'C', 'D']

export function Simulador() {
  const [fase, setFase] = useState<Fase>('inicio')
  const [practica, setPractica] = useState(false)
  const [preguntas, setPreguntas] = useState<Pregunta[]>([])
  const [respuestas, setRespuestas] = useState<(number | null)[]>([])
  const [idx, setIdx] = useState(0)
  const [restante, setRestante] = useState(EXAMEN.minutos * 60)
  const [inicio, setInicio] = useState(0)
  const [segundos, setSegundos] = useState(0)
  const mejor = getMejorResultado()

  const empezar = () => {
    const p = armarExamen()
    setPreguntas(p)
    setRespuestas(Array(p.length).fill(null))
    setIdx(0)
    setRestante(EXAMEN.minutos * 60)
    setInicio(Date.now())
    setFase('examen')
  }

  const terminar = () => {
    const correctas = preguntas.filter((p, i) => respuestas[i] === p.correcta).length
    const seg = Math.round((Date.now() - inicio) / 1000)
    setSegundos(seg)
    guardarResultado({ correctas, total: preguntas.length, fecha: new Date().toISOString(), segundos: seg })
    setFase('resultado')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Cuenta regresiva (solo en modo examen)
  useEffect(() => {
    if (fase !== 'examen' || practica) return
    const id = window.setInterval(() => setRestante((s) => s - 1), 1000)
    return () => window.clearInterval(id)
  }, [fase, practica])

  useEffect(() => {
    if (fase === 'examen' && !practica && restante <= 0) terminar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restante])

  if (fase === 'inicio') {
    return (
      <Card className="overflow-hidden" padding="none">
        <div className="flex flex-col gap-6 p-5 sm:flex-row sm:items-center sm:p-7">
          <div className="flex shrink-0 justify-center gap-2 sm:flex-col" aria-hidden>
            <SenalVial tipo="pare" size={64} />
            <SenalVial tipo="ceda" size={64} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-extrabold text-ink">Simulador del examen teórico</h3>
            <p className="mt-1 text-sm text-muted">Preguntas basadas en la Ley Nacional de Tránsito, como las del examen real.</p>
            <ul className="mt-4 grid gap-2 text-sm text-ink sm:grid-cols-3">
              <li className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 shrink-0 text-primary-ink" aria-hidden /> {EXAMEN.preguntas} preguntas
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-primary-ink" aria-hidden /> {EXAMEN.minutos} minutos
              </li>
              <li className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 shrink-0 text-primary-ink" aria-hidden /> Aprobás con {EXAMEN.aprobarCon}
              </li>
            </ul>
            {mejor && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">
                <Trophy className="h-4 w-4" aria-hidden /> Tu mejor resultado: {mejor.correctas}/{mejor.total} · {getIntentos()} intento{getIntentos() === 1 ? '' : 's'}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-4 border-t border-line bg-surface-2/50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="sm:max-w-xs">
            <Switch checked={practica} onChange={setPractica} label="Modo práctica" description="Ves la respuesta correcta y la explicación en cada pregunta, sin tiempo." />
          </div>
          <Button size="lg" onClick={empezar} rightIcon={<ArrowRight className="h-5 w-5" />}>
            {practica ? 'Empezar a practicar' : 'Empezar examen'}
          </Button>
        </div>
      </Card>
    )
  }

  if (fase === 'resultado') return <Resultado preguntas={preguntas} respuestas={respuestas} segundos={segundos} onReintentar={() => setFase('inicio')} />

  // ---------- Examen en curso ----------
  const p = preguntas[idx]
  const elegida = respuestas[idx]
  const respondida = elegida !== null
  const mostrarCorreccion = practica && respondida
  const respondidas = respuestas.filter((r) => r !== null).length
  const mm = String(Math.max(0, Math.floor(restante / 60))).padStart(2, '0')
  const ss = String(Math.max(0, restante % 60)).padStart(2, '0')
  const ultima = idx === preguntas.length - 1

  const elegir = (i: number) => {
    if (mostrarCorreccion) return
    setRespuestas((r) => r.map((x, j) => (j === idx ? i : x)))
  }

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="border-b border-line p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ink">
            Pregunta {idx + 1} <span className="text-muted">de {preguntas.length}</span>
            <span className="ml-2 rounded-full bg-surface-2 px-2 py-0.5 text-2xs font-bold uppercase tracking-wider text-muted">{p.tema}</span>
          </p>
          {practica ? (
            <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent-ink">Práctica</span>
          ) : (
            <span
              className={cn('tabular inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold', restante < 120 ? 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300' : 'bg-surface-2 text-ink')}
              role="timer"
              aria-label={`Quedan ${mm} minutos y ${ss} segundos`}
            >
              <Timer className="h-3.5 w-3.5" aria-hidden /> {mm}:{ss}
            </span>
          )}
        </div>
        <div className="mt-3 flex gap-1" aria-hidden>
          {preguntas.map((_, i) => (
            <span
              key={i}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-colors',
                i === idx ? 'bg-primary' : respuestas[i] !== null ? (practica ? (respuestas[i] === preguntas[i].correcta ? 'bg-emerald-500' : 'bg-red-400') : 'bg-primary/40') : 'bg-line',
              )}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={p.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }} className="p-4 sm:p-6">
          {p.senal && (
            <div className="mb-4 flex justify-center">
              <SenalVial tipo={p.senal} size={112} />
            </div>
          )}
          <h3 className="text-balance text-lg font-bold leading-snug text-ink sm:text-xl" id={`preg-${p.id}`}>
            {p.pregunta}
          </h3>

          <div className="mt-5 space-y-2.5" role="radiogroup" aria-labelledby={`preg-${p.id}`}>
            {p.opciones.map((op, i) => {
              const sel = elegida === i
              const esCorrecta = i === p.correcta
              const estado = mostrarCorreccion ? (esCorrecta ? 'bien' : sel ? 'mal' : 'neutro') : sel ? 'sel' : 'neutro'
              return (
                <button
                  key={op}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  disabled={mostrarCorreccion}
                  onClick={() => elegir(i)}
                  className={cn(
                    'flex min-h-[56px] w-full items-center gap-3 rounded-2xl border p-3 text-left text-[0.9375rem] font-medium transition-colors disabled:cursor-default',
                    estado === 'sel' && 'border-primary bg-primary-soft/60 text-ink ring-1 ring-primary',
                    estado === 'bien' && 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-100',
                    estado === 'mal' && 'border-red-400 bg-red-50 text-red-900 dark:bg-red-500/10 dark:text-red-100',
                    estado === 'neutro' && 'border-line bg-surface text-ink hover:bg-surface-2',
                  )}
                >
                  <span
                    className={cn(
                      'grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold',
                      estado === 'sel' && 'bg-primary text-primary-fg',
                      estado === 'bien' && 'bg-emerald-600 text-white',
                      estado === 'mal' && 'bg-red-500 text-white',
                      estado === 'neutro' && 'bg-surface-2 text-muted',
                    )}
                  >
                    {estado === 'bien' ? <CheckCircle2 className="h-5 w-5" /> : estado === 'mal' ? <XCircle className="h-5 w-5" /> : LETRAS[i]}
                  </span>
                  {op}
                </button>
              )
            })}
          </div>

          {mostrarCorreccion && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className={cn('mt-4 rounded-2xl p-4 text-sm', elegida === p.correcta ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-100' : 'bg-amber-50 text-amber-900 dark:bg-amber-500/10 dark:text-amber-100')}
            >
              <p className="font-bold">{elegida === p.correcta ? '¡Correcto!' : 'No es correcta'}</p>
              <p className="mt-1">{p.explicacion}</p>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between gap-3 border-t border-line bg-surface-2/40 p-4 sm:px-6">
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0}>
          Anterior
        </Button>
        <span className="text-xs text-muted">
          {respondidas}/{preguntas.length} respondidas
        </span>
        {ultima ? (
          <Button size="sm" variant="success" onClick={terminar} disabled={!respondida}>
            Terminar
          </Button>
        ) : (
          <Button size="sm" onClick={() => setIdx((i) => i + 1)} disabled={!respondida} rightIcon={<ArrowRight className="h-4 w-4" />}>
            Siguiente
          </Button>
        )}
      </div>
    </Card>
  )
}

function Resultado({ preguntas, respuestas, segundos, onReintentar }: { preguntas: Pregunta[]; respuestas: (number | null)[]; segundos: number; onReintentar: () => void }) {
  const correctas = preguntas.filter((p, i) => respuestas[i] === p.correcta).length
  const aprobado = correctas >= EXAMEN.aprobarCon
  const pct = correctas / preguntas.length
  const errores = preguntas.map((p, i) => ({ p, r: respuestas[i] })).filter(({ p, r }) => r !== p.correcta)
  const porTema = useMemo(() => {
    const m = new Map<string, { ok: number; total: number }>()
    preguntas.forEach((p, i) => {
      const t = m.get(p.tema) ?? { ok: 0, total: 0 }
      t.total++
      if (respuestas[i] === p.correcta) t.ok++
      m.set(p.tema, t)
    })
    return [...m.entries()].sort((a, b) => a[1].ok / a[1].total - b[1].ok / b[1].total)
  }, [preguntas, respuestas])
  const R = 52
  const C = 2 * Math.PI * R

  return (
    <div className="space-y-4">
      <Card className="text-center">
        <div className="relative mx-auto h-36 w-36">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
            <circle cx="60" cy="60" r={R} fill="none" strokeWidth="10" className="stroke-line" />
            <motion.circle
              cx="60"
              cy="60"
              r={R}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              className={aprobado ? 'stroke-emerald-500' : 'stroke-amber-500'}
              strokeDasharray={C}
              initial={{ strokeDashoffset: C }}
              animate={{ strokeDashoffset: C * (1 - pct) }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <p className="tabular text-3xl font-extrabold text-ink">
              {correctas}
              <span className="text-lg text-muted">/{preguntas.length}</span>
            </p>
          </div>
        </div>
        <h3 className={cn('mt-4 text-2xl font-extrabold', aprobado ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300')}>{aprobado ? '¡Aprobado!' : 'Todavía no'}</h3>
        <p className="mt-1 text-sm text-muted">
          {aprobado ? 'Estás listo para el examen teórico.' : `Necesitás ${EXAMEN.aprobarCon} respuestas correctas. Repasá los temas marcados y volvé a intentarlo.`}
          {' · '}
          {Math.floor(segundos / 60)} min {segundos % 60} s
        </p>
        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <Button variant="outline" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={onReintentar}>
            Intentar de nuevo
          </Button>
          <ButtonLink to="/turnos?tramite=licencia&sub=original" leftIcon={<CalendarPlus className="h-4 w-4" />}>
            Sacar turno para el examen
          </ButtonLink>
        </div>
      </Card>

      <Card>
        <h4 className="font-bold text-ink">Resultado por tema</h4>
        <ul className="mt-3 space-y-3">
          {porTema.map(([tema, v]) => (
            <li key={tema}>
              <div className="flex justify-between text-sm">
                <span className="text-ink">{tema}</span>
                <span className="tabular font-semibold text-muted">
                  {v.ok}/{v.total}
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2">
                <div className={cn('h-full rounded-full', v.ok === v.total ? 'bg-emerald-500' : v.ok / v.total >= 0.5 ? 'bg-amber-500' : 'bg-red-400')} style={{ width: `${(v.ok / v.total) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {errores.length > 0 && (
        <Card padding="none" className="overflow-hidden">
          <h4 className="border-b border-line px-5 py-4 font-bold text-ink">Repasá tus errores ({errores.length})</h4>
          <ul className="divide-y divide-line">
            {errores.map(({ p, r }) => (
              <li key={p.id} className="flex gap-4 px-5 py-4">
                {p.senal && (
                  <div className="shrink-0">
                    <SenalVial tipo={p.senal} size={48} />
                  </div>
                )}
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-ink">{p.pregunta}</p>
                  {r !== null && (
                    <p className="mt-1.5 flex gap-1.5 text-red-700 dark:text-red-300">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> Respondiste: {p.opciones[r]}
                    </p>
                  )}
                  <p className="mt-1 flex gap-1.5 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> Correcta: {p.opciones[p.correcta]}
                  </p>
                  <p className="mt-1.5 text-muted">{p.explicacion}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
