import { Suspense, useEffect, useRef, useState } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { BottomNav } from './BottomNav'
import { MoreSheet } from './MoreSheet'
import { Sidebar } from './Sidebar'
import { Footer } from './Footer'
import { AvisoConexion } from './AvisoConexion'
import { Spinner } from '@/components/ui'

export function AppShell() {
  const location = useLocation()
  const outlet = useOutlet()
  const [masAbierto, setMasAbierto] = useState(false)

  const primeraCarga = useRef(true)
  useEffect(() => {
    window.scrollTo({ top: 0 })
    setMasAbierto(false)
    // Al cambiar de pantalla, el foco va al contenido para que los lectores de pantalla anuncien la nueva página
    if (primeraCarga.current) {
      primeraCarga.current = false
      return
    }
    const id = window.setTimeout(() => document.getElementById('contenido')?.focus({ preventScroll: true }), 250)
    return () => window.clearTimeout(id)
  }, [location.pathname])

  return (
    <div className="isolate min-h-dvh overflow-x-clip bg-bg">
      <div className="fondo-ambiente pointer-events-none fixed inset-0 -z-10 print:hidden" aria-hidden />
      <a
        href="#contenido"
        className="sr-only z-[80] rounded-xl bg-primary px-4 py-3 font-semibold text-primary-fg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <AvisoConexion />
      <Sidebar />
      <div className="flex min-h-dvh flex-col lg:pl-72 print:pl-0">
        <main id="contenido" className="flex-1 focus:outline-none" tabIndex={-1}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <Suspense
                fallback={
                  <div className="grid min-h-[60vh] place-items-center text-primary-ink" role="status" aria-label="Cargando">
                    <Spinner className="h-7 w-7" />
                  </div>
                }
              >
                {outlet}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
        <div className="pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0 print:hidden">
          <Footer />
        </div>
      </div>
      <BottomNav onMas={() => setMasAbierto(true)} masAbierto={masAbierto} />
      <MoreSheet open={masAbierto} onClose={() => setMasAbierto(false)} />
    </div>
  )
}
