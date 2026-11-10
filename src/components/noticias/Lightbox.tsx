import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

/** Visor de imágenes a pantalla completa. Flechas del teclado, Esc y deslizar para navegar. */
export function Lightbox({
  imagenes,
  indice,
  onCambiar,
  onCerrar,
  titulo,
}: {
  imagenes: string[]
  indice: number | null
  onCambiar: (i: number) => void
  onCerrar: () => void
  titulo: string
}) {
  const cerrarRef = useRef<HTMLButtonElement>(null)
  const abierto = indice !== null
  const total = imagenes.length
  const i = indice ?? 0

  useEffect(() => {
    if (!abierto) return
    const previo = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    cerrarRef.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      previo?.focus?.()
    }
  }, [abierto])

  useEffect(() => {
    if (!abierto) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar()
      if (e.key === 'ArrowRight') onCambiar(((indice ?? 0) + 1) % total)
      if (e.key === 'ArrowLeft') onCambiar(((indice ?? 0) - 1 + total) % total)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [abierto, indice, total, onCambiar, onCerrar])

  return createPortal(
    <AnimatePresence>
      {abierto && (
        <motion.div
          className="fixed inset-0 z-[90] flex flex-col bg-black/95"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Galería: ${titulo}`}
        >
          <div className="safe-top flex items-center justify-between p-3 text-white">
            <p className="tabular px-2 text-sm font-semibold text-white/80" aria-live="polite">
              {i + 1} de {total}
            </p>
            <button ref={cerrarRef} type="button" onClick={onCerrar} aria-label="Cerrar galería" className="grid h-11 w-11 place-items-center rounded-full bg-white/10 hover:bg-white/20">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-2 pb-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={imagenes[i]}
                src={imagenes[i]}
                alt={`Imagen ${i + 1} de ${total}: ${titulo}`}
                className="max-h-full max-w-full select-none rounded-xl object-contain"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                drag={total > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.4}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80) onCambiar((i + 1) % total)
                  else if (info.offset.x > 80) onCambiar((i - 1 + total) % total)
                }}
              />
            </AnimatePresence>
            {total > 1 && (
              <>
                <button type="button" onClick={() => onCambiar((i - 1 + total) % total)} aria-label="Imagen anterior" className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:grid">
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button type="button" onClick={() => onCambiar((i + 1) % total)} aria-label="Imagen siguiente" className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:grid">
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
