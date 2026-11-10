import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { EVENTO_NOTIFICACIONES, getLeidas, getNotificaciones, marcarLeidas, type Notificacion } from '@/services/notificaciones'

/** Notificaciones del vecino + cuáles están sin leer. Se actualiza en toda la app al marcar como leídas. */
export function useNotificaciones() {
  const { usuario } = useAuth()
  const [lista, setLista] = useState<Notificacion[] | null>(null)
  const [leidas, setLeidas] = useState<string[]>(() => getLeidas())

  useEffect(() => {
    let vivo = true
    getNotificaciones(usuario).then((l) => vivo && setLista(l))
    const onCambio = () => {
      setLeidas(getLeidas())
      getNotificaciones(usuario).then((l) => vivo && setLista(l))
    }
    window.addEventListener(EVENTO_NOTIFICACIONES, onCambio)
    return () => {
      vivo = false
      window.removeEventListener(EVENTO_NOTIFICACIONES, onCambio)
    }
  }, [usuario])

  const noLeidas = (lista ?? []).filter((n) => !leidas.includes(n.id))
  const marcar = useCallback((ids: string[]) => marcarLeidas(ids), [])

  return { lista, leidas, noLeidas: noLeidas.length, marcar }
}
