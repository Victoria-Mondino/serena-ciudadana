import { cn } from '@/lib/cn'

/** Formatea el dominio según el formato argentino */
export function formatDominio(dominio: string): string {
  const d = dominio.replace(/\s/g, '').toUpperCase()
  if (/^[A-Z]{2}\d{3}[A-Z]{2}$/.test(d)) return `${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}` // auto Mercosur
  if (/^[A-Z]\d{3}[A-Z]{3}$/.test(d)) return `${d.slice(0, 1)} ${d.slice(1, 4)} ${d.slice(4)}` // moto Mercosur
  if (/^[A-Z]{3}\d{3}$/.test(d)) return `${d.slice(0, 3)} ${d.slice(3)}` // formato anterior
  return d
}

/** Chapa patente: Mercosur (blanca con franja azul) o formato anterior (negra) */
export function Patente({ dominio, className }: { dominio: string; className?: string }) {
  const d = dominio.replace(/\s/g, '').toUpperCase()
  const viejo = /^[A-Z]{3}\d{3}$/.test(d)
  return (
    <span
      className={cn(
        'inline-flex w-[6.75rem] shrink-0 flex-col overflow-hidden rounded-md border-2 text-center shadow-sm',
        viejo ? 'border-slate-700 bg-slate-900 text-white' : 'border-slate-800 bg-white text-slate-900',
        className,
      )}
      aria-label={`Dominio ${formatDominio(d)}`}
      role="img"
    >
      {!viejo && <span className="bg-[#1d4ea8] py-px text-[0.45rem] font-bold uppercase leading-tight tracking-[0.12em] text-white">República Argentina</span>}
      <span className={cn('tabular whitespace-nowrap font-extrabold tracking-wider', viejo ? 'py-1.5 text-base' : 'py-1 text-[0.95rem]')}>{formatDominio(d)}</span>
    </span>
  )
}
