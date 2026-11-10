import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Clock, Expand, Images, Newspaper, Share2 } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ButtonLink, Card, EmptyState, ErrorState, IconButton, Skeleton, SkeletonText, SmartImage } from '@/components/ui'
import { CategoriaChip, NoticiaCard, Zona } from '@/components/noticias/NoticiaCard'
import { Lightbox } from '@/components/noticias/Lightbox'
import { BarraCompartir, useCompartir } from '@/components/noticias/Compartir'
import { useAsync } from '@/hooks/useAsync'
import { getNoticia, getRelacionadas } from '@/services/noticias'
import { capitalize, formatDate } from '@/lib/format'
import { municipio } from '@/config/municipio'

export default function NoticiaDetalle() {
  const { id = '' } = useParams()
  const { data: noticia, status, retry } = useAsync(() => getNoticia(id), [id])
  const relacionadas = useAsync(() => (noticia ? getRelacionadas(noticia) : Promise.resolve([])), [noticia?.id])
  const [foto, setFoto] = useState<number | null>(null)
  const compartir = useCompartir()

  if (status === 'error') {
    return (
      <>
        <PageHeader title="Noticias" back="/noticias" />
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
          <Card padding="none">
            <ErrorState title="No pudimos cargar la noticia" onRetry={retry} />
          </Card>
        </div>
      </>
    )
  }

  if (status === 'ok' && !noticia) {
    return (
      <>
        <PageHeader title="Noticias" back="/noticias" />
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
          <Card padding="none">
            <EmptyState
              icon={<Newspaper className="h-7 w-7" />}
              title="Esta noticia no existe o fue retirada"
              description="Puede que el enlace esté incompleto. Mirá las últimas novedades de la ciudad."
              action={
                <ButtonLink to="/noticias" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Ir a Noticias
                </ButtonLink>
              }
            />
          </Card>
        </div>
      </>
    )
  }

  // En producción se comparte la dirección pública; en desarrollo, la local
  const url = `${import.meta.env.PROD ? municipio.urlPublica : window.location.origin}/noticias/${id}`
  const imagenes = noticia ? [noticia.imagen, ...noticia.galeria] : []

  return (
    <>
      <PageHeader
        title="Noticias"
        back="/noticias"
        actions={
          noticia && (
            <IconButton label="Compartir noticia" onClick={() => compartir(noticia.titulo, url)}>
              <Share2 className="h-5 w-5" />
            </IconButton>
          )
        }
      />

      <article className="mx-auto max-w-3xl px-4 pb-8 pt-4 sm:px-6 lg:pt-0">
        {!noticia ? (
          <div className="space-y-4" aria-busy="true" aria-label="Cargando noticia">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="aspect-[16/9] w-full" rounded="rounded-3xl" />
            <SkeletonText lines={5} />
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <CategoriaChip categoria={noticia.categoria} />
              <Zona zona={noticia.zona} />
            </div>
            <h1 className="mt-3 text-balance text-[1.75rem] font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">{noticia.titulo}</h1>
            <p className="mt-3 text-lg leading-relaxed text-muted">{noticia.bajada}</p>
            <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-subtle">
              <time dateTime={noticia.fecha}>{capitalize(formatDate(noticia.fecha, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</time>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" aria-hidden /> {noticia.lectura} min de lectura
              </span>
            </p>

            <button type="button" onClick={() => setFoto(0)} className="group relative mt-6 block w-full overflow-hidden rounded-3xl" aria-label="Ver la imagen en grande">
              <SmartImage src={noticia.imagen} alt={noticia.titulo} className="aspect-[16/9]" eager />
              <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white opacity-90 backdrop-blur group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" aria-hidden /> Ampliar
              </span>
            </button>

            <div className="mt-7 space-y-5 text-[1.0625rem] leading-[1.75] text-ink/90">
              {noticia.cuerpo.map((p, i) => (
                <p key={i} className={i === 0 ? 'first-letter:float-left first-letter:mr-1.5 first-letter:mt-1 first-letter:text-[3.25rem] first-letter:font-extrabold first-letter:leading-[0.8] first-letter:text-primary-ink' : ''}>
                  {p}
                </p>
              ))}
            </div>

            {noticia.galeria.length > 0 && (
              <section className="mt-9" aria-labelledby="galeria-titulo">
                <h2 id="galeria-titulo" className="flex items-center gap-2 text-lg font-bold text-ink">
                  <Images className="h-5 w-5 text-muted" aria-hidden /> Galería
                  <span className="text-sm font-semibold text-subtle">· {imagenes.length} fotos</span>
                </h2>
                <ul className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
                  {imagenes.map((src, i) => (
                    <li key={src}>
                      <button type="button" onClick={() => setFoto(i)} className="group block w-full overflow-hidden rounded-2xl" aria-label={`Abrir foto ${i + 1} de ${imagenes.length}`}>
                        <SmartImage src={src} alt="" className="aspect-square transition-transform duration-300 group-hover:scale-105" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="mt-9 rounded-3xl border border-line bg-surface-2/60 p-5">
              <p className="text-sm font-bold text-ink">¿Te sirvió? Compartila con tus vecinos</p>
              <BarraCompartir titulo={noticia.titulo} url={url} className="mt-3" />
            </div>

            <Lightbox imagenes={imagenes} indice={foto} onCambiar={setFoto} onCerrar={() => setFoto(null)} titulo={noticia.titulo} />
          </motion.div>
        )}
      </article>

      {noticia && (
        <section className="border-t border-line/70 bg-surface/50" aria-labelledby="relacionadas-titulo">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10">
            <h2 id="relacionadas-titulo" className="mb-4 text-lg font-bold text-ink">
              También te puede interesar
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {relacionadas.data
                ? relacionadas.data.map((n, i) => (
                    <li key={n.id} className={i === 2 ? 'hidden lg:block' : ''}>
                      <NoticiaCard noticia={n} />
                    </li>
                  ))
                : [0, 1, 2].map((i) => (
                    <li key={i} className={i === 2 ? 'hidden lg:block' : ''}>
                      <Skeleton className="h-64" rounded="rounded-3xl" />
                    </li>
                  ))}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}
