import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react'

type Estado<T> = { status: 'cargando'; data: T | null; error: null } | { status: 'ok'; data: T; error: null } | { status: 'error'; data: T | null; error: Error }

/** Ejecuta una promesa y expone estado de carga/error/datos + reintento */
export function useAsync<T>(fn: () => Promise<T>, deps: DependencyList = []) {
  const [state, setState] = useState<Estado<T>>({ status: 'cargando', data: null, error: null })
  const fnRef = useRef(fn)
  fnRef.current = fn

  const run = useCallback(() => {
    let vivo = true
    setState((s) => ({ status: 'cargando', data: s.data, error: null }))
    fnRef
      .current()
      .then((data) => vivo && setState({ status: 'ok', data, error: null }))
      .catch((error: Error) => vivo && setState((s) => ({ status: 'error', data: s.data, error })))
    return () => {
      vivo = false
    }
  }, [])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(run, deps)

  return { ...state, retry: run }
}
