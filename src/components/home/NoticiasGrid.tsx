import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { ErrorState, Skeleton } from '@/components/ui'
import { NoticiaCard } from '@/components/noticias/NoticiaCard'
import { useAsync } from '@/hooks/useAsync'
import { getNoticias } from '@/services/noticias'

/** Grilla con las 4 noticias más recientes, cada una con su barrio o zona */
export function NoticiasGrid() {
  const { data, status, retry } = useAsync(getNoticias)
  const ultimas = data?.slice(0, 4)

  return (
    <section aria-labelledby="noticias-titulo">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="noticias-titulo" className="text-lg font-bold text-ink">
          Últimas noticias
        </h2>
        <Link to="/noticias" className="flex min-h-[44px] items-center gap-1 rounded-xl px-2 text-sm font-semibold text-primary-ink hover:underline">
          Ver todas <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      {status === 'error' && !data ? (
        <div className="rounded-3xl border border-line bg-surface">
          <ErrorState compact title="No pudimos cargar las noticias" onRetry={retry} />
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {!ultimas
            ? [0, 1, 2, 3].map((i) => (
                <li key={i} className="overflow-hidden rounded-3xl border border-line bg-surface">
                  <Skeleton className="aspect-[4/3] w-full" rounded="rounded-none" />
                  <div className="space-y-2 p-3 sm:p-4">
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </li>
              ))
            : ultimas.map((n, i) => (
                <li key={n.id}>
                  <NoticiaCard noticia={n} eager={i < 2} />
                </li>
              ))}
        </ul>
      )}
    </section>
  )
}
