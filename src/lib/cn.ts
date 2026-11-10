type ClassValue = string | number | false | null | undefined | ClassValue[]

/** Une clases condicionales: cn('a', cond && 'b') */
export function cn(...values: ClassValue[]): string {
  const out: string[] = []
  for (const v of values) {
    if (!v) continue
    if (Array.isArray(v)) out.push(cn(...v))
    else out.push(String(v))
  }
  return out.join(' ')
}
