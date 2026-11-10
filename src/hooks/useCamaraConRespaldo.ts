import { useCallback, useState } from 'react'
import type { Camara } from '@/config/camaras'
import { estaCaida, getCamarasActivas, marcarCaida } from '@/services/camaras'

/**
 * Elige qué cámara mostrar y, si falla, pasa sola a la siguiente que no haya fallado.
 * Así siempre se ve alguna en vivo mientras quede al menos una transmitiendo.
 */
export function useCamaraConRespaldo(inicialId?: string | null) {
  const [id, setId] = useState<string | undefined>(() => {
    const lista = getCamarasActivas()
    return (lista.find((c) => c.id === inicialId && !estaCaida(c.id)) ?? lista[0])?.id
  })
  const [aviso, setAviso] = useState<string | null>(null)

  const lista = getCamarasActivas()
  const camara: Camara | undefined = lista.find((c) => c.id === id)

  const onFalla = useCallback(() => {
    if (!id) return
    const caida = getCamarasActivas().find((c) => c.id === id)
    marcarCaida(id)
    const siguiente = getCamarasActivas().find((c) => !estaCaida(c.id))
    if (siguiente) {
      setAviso(`${caida?.nombre ?? 'La cámara'} no está transmitiendo. Te mostramos ${siguiente.nombre}.`)
      setId(siguiente.id)
    } else {
      setAviso(null)
    }
  }, [id])

  const elegir = useCallback((nuevo: string) => {
    setAviso(null)
    setId(nuevo)
  }, [])

  const todasCaidas = lista.length > 0 && lista.every((c) => estaCaida(c.id))

  return { camara, lista, elegir, onFalla: todasCaidas ? undefined : onFalla, aviso, cerrarAviso: () => setAviso(null) }
}
