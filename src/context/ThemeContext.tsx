import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { storage } from '@/services/storage'
import { municipio } from '@/config/municipio'

export type Tema = 'claro' | 'oscuro' | 'sistema'

interface ThemeValue {
  tema: Tema
  esOscuro: boolean
  setTema: (t: Tema) => void
  alternar: () => void
  textoGrande: boolean
  setTextoGrande: (v: boolean) => void
}

const ThemeContext = createContext<ThemeValue | null>(null)

const media = () => window.matchMedia('(prefers-color-scheme: dark)')

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTemaState] = useState<Tema>(() => storage.get<Tema>('tema', 'sistema'))
  const [sistemaOscuro, setSistemaOscuro] = useState(() => media().matches)
  const [textoGrande, setTextoGrandeState] = useState(() => storage.get('texto-grande', false))

  useEffect(() => {
    const mq = media()
    const onChange = (e: MediaQueryListEvent) => setSistemaOscuro(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const esOscuro = tema === 'oscuro' || (tema === 'sistema' && sistemaOscuro)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', esOscuro)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', esOscuro ? '#070C1B' : municipio.colores.primarioOscuro)
  }, [esOscuro])

  useEffect(() => {
    document.documentElement.classList.toggle('texto-grande', textoGrande)
  }, [textoGrande])

  const setTema = useCallback((t: Tema) => {
    setTemaState(t)
    storage.set('tema', t)
  }, [])

  const setTextoGrande = useCallback((v: boolean) => {
    setTextoGrandeState(v)
    storage.set('texto-grande', v)
  }, [])

  const value = useMemo<ThemeValue>(
    () => ({ tema, esOscuro, setTema, alternar: () => setTema(esOscuro ? 'claro' : 'oscuro'), textoGrande, setTextoGrande }),
    [tema, esOscuro, setTema, textoGrande, setTextoGrande],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme debe usarse dentro de ThemeProvider')
  return ctx
}
