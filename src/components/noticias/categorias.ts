import type { CategoriaNoticia } from '@/services/noticias'

/** Color de cada categoría: punto, fondo suave y texto (con contraste AA en ambos temas) */
export const estiloCategoria: Record<CategoriaNoticia, { punto: string; chip: string }> = {
  Obras: { punto: 'bg-amber-500', chip: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300' },
  Cultura: { punto: 'bg-fuchsia-500', chip: 'bg-fuchsia-50 text-fuchsia-800 dark:bg-fuchsia-500/15 dark:text-fuchsia-300' },
  Salud: { punto: 'bg-emerald-500', chip: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300' },
  Deportes: { punto: 'bg-sky-500', chip: 'bg-sky-50 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300' },
  Servicios: { punto: 'bg-slate-500', chip: 'bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-200' },
  Educación: { punto: 'bg-indigo-500', chip: 'bg-indigo-50 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-300' },
}
