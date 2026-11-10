import { useEffect } from 'react'

/**
 * Indica que la pantalla tiene una barra de acción fija sobre la navegación inferior (celular),
 * para que los avisos (toasts) se ubiquen por encima y no la tapen.
 */
export function useBarraAccion(activa = true) {
  useEffect(() => {
    if (!activa) return
    document.documentElement.classList.add('con-barra-accion')
    return () => document.documentElement.classList.remove('con-barra-accion')
  }, [activa])
}
