import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { WifiOff } from 'lucide-react'
import { useToast } from '@/context/ToastContext'

/** Franja fija cuando no hay conexión; al volver, un aviso breve */
export function AvisoConexion() {
  const [online, setOnline] = useState(() => navigator.onLine)
  const toast = useToast()
  const estuvoOffline = useRef(false)

  useEffect(() => {
    const on = () => {
      setOnline(true)
      if (estuvoOffline.current) toast({ title: 'Volviste a tener conexión' })
      estuvoOffline.current = false
    }
    const off = () => {
      setOnline(false)
      estuvoOffline.current = true
    }
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [toast])

  return (
    <AnimatePresence>
      {!online && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          role="status"
          className="safe-top fixed inset-x-0 top-0 z-[75] flex items-center justify-center gap-2 bg-ink px-4 py-2 text-center text-sm font-semibold text-bg shadow-lg lg:left-72 print:hidden"
        >
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden />
          Sin conexión. Te mostramos la última información guardada.
        </motion.div>
      )}
    </AnimatePresence>
  )
}
