import { useMemo } from 'react'

/**
 * Dibuja un código con aspecto de QR a partir de un texto (simulado, no es un QR real).
 * Al conectar una pasarela real, reemplazar por el QR que devuelva el proveedor.
 */
export function QrSimulado({ valor, size = 176, className }: { valor: string; size?: number; className?: string }) {
  const n = 25
  const celdas = useMemo(() => {
    let h = 2166136261
    for (const ch of valor) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
    const rnd = () => {
      h ^= h << 13
      h ^= h >>> 17
      h ^= h << 5
      return ((h >>> 0) % 1000) / 1000
    }
    const enFinder = (x: number, y: number) => (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9)
    const out: [number, number][] = []
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!enFinder(x, y) && rnd() > 0.52) out.push([x, y])
    return out
  }, [valor])

  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={7} rx={1.2} fill="#0E1B40" />
      <rect x={x + 1} y={y + 1} width={5} height={5} rx={0.8} fill="#fff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.6} fill="#0E1B40" />
    </g>
  )

  return (
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} width={size} height={size} className={className} role="img" aria-label="Código QR de pago">
      <rect x={-2} y={-2} width={n + 4} height={n + 4} rx={2} fill="#fff" />
      {celdas.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x + 0.08} y={y + 0.08} width={0.84} height={0.84} rx={0.2} fill="#0E1B40" />
      ))}
      {finder(0, 0)}
      {finder(n - 7, 0)}
      {finder(0, n - 7)}
    </svg>
  )
}
