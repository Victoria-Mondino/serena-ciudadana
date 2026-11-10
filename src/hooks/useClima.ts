import { useCallback, useEffect, useState } from 'react'
import { getClima, getClimaEnCache, type Clima } from '@/services/clima'

export function useClima() {
  const [clima, setClima] = useState<Clima | null>(() => getClimaEnCache())
  const [estado, setEstado] = useState<'cargando' | 'ok' | 'error'>(() => (getClimaEnCache() ? 'ok' : 'cargando'))
  const [desdeCache, setDesdeCache] = useState(false)

  const cargar = useCallback((forzar = false) => {
    setEstado((e) => (e === 'ok' ? 'ok' : 'cargando'))
    getClima({ forzar })
      .then((r) => {
        setClima(r.clima)
        setDesdeCache(r.desdeCache)
        setEstado('ok')
      })
      .catch(() => setEstado('error'))
  }, [])

  useEffect(() => {
    cargar()
    const id = window.setInterval(() => cargar(), 15 * 60_000)
    return () => window.clearInterval(id)
  }, [cargar])

  return { clima, estado, desdeCache, reintentar: () => cargar(true) }
}
