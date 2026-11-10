import { lazy } from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import Inicio from '@/pages/Inicio'
import NoEncontrada from '@/pages/NoEncontrada'
import ErrorInesperado from '@/pages/ErrorInesperado'
const Camara = lazy(() => import('@/pages/Camara'))
const Noticias = lazy(() => import('@/pages/Noticias'))
const Cuenta = lazy(() => import('@/pages/cuenta/Cuenta'))
const Registro = lazy(() => import('@/pages/cuenta/Registro'))
import { RequireAuth } from '@/components/auth/RequireAuth'
import { useAuth } from '@/context/AuthContext'
const NoticiaDetalle = lazy(() => import('@/pages/NoticiaDetalle'))
const Deudas = lazy(() => import('@/pages/deudas/Deudas'))
const Historial = lazy(() => import('@/pages/deudas/Historial'))
const Comprobante = lazy(() => import('@/pages/deudas/Comprobante'))
const Consulta = lazy(() => import('@/pages/deudas/Consulta'))
const SacarTurno = lazy(() => import('@/pages/turnos/SacarTurno'))
const MisTurnos = lazy(() => import('@/pages/turnos/MisTurnos'))
const Licencia = lazy(() => import('@/pages/licencia/Licencia'))
const Reclamos = lazy(() => import('@/pages/reclamos/Reclamos'))
const NuevoReclamo = lazy(() => import('@/pages/reclamos/NuevoReclamo'))
const DetalleReclamo = lazy(() => import('@/pages/reclamos/DetalleReclamo'))
const Notificaciones = lazy(() => import('@/pages/extras/Notificaciones'))
const Telefonos = lazy(() => import('@/pages/extras/Telefonos'))
const Tramites = lazy(() => import('@/pages/extras/Tramites'))

const SistemaDiseno = lazy(() => import('@/pages/SistemaDiseno'))

function SoloSinSesion({ children }: { children: JSX.Element }) {
  const { usuario } = useAuth()
  return usuario ? <Navigate to="/cuenta" replace /> : children
}

const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <ErrorInesperado />,
    children: [
      { path: '/', element: <Inicio /> },
      { path: '/noticias', element: <Noticias /> },
      { path: '/noticias/:id', element: <NoticiaDetalle /> },
      { path: '/turnos', element: <SacarTurno /> },
      { path: '/turnos/mis-turnos', element: <RequireAuth motivo="Para ver y gestionar tus turnos necesitás ingresar con tu DNI."><MisTurnos /></RequireAuth> },
      { path: '/cuenta', element: <Cuenta /> },
      { path: '/cuenta/registro', element: <SoloSinSesion><Registro /></SoloSinSesion> },
      { path: '/deudas/consulta', element: <Consulta /> },
      { path: '/deudas', element: <RequireAuth motivo="Para ver y pagar tus deudas necesitás ingresar con tu DNI."><Deudas /></RequireAuth> },
      { path: '/deudas/historial', element: <RequireAuth motivo="Para ver tus pagos necesitás ingresar con tu DNI."><Historial /></RequireAuth> },
      { path: '/deudas/comprobante/:id', element: <RequireAuth motivo="Para ver el comprobante necesitás ingresar con tu DNI."><Comprobante /></RequireAuth> },
      { path: '/licencia', element: <Licencia /> },
      { path: '/camara', element: <Camara /> },
      { path: '/reclamos', element: <Reclamos /> },
      { path: '/reclamos/nuevo', element: <NuevoReclamo /> },
      { path: '/reclamos/:numero', element: <DetalleReclamo /> },
      { path: '/tramites', element: <Tramites /> },
      { path: '/telefonos', element: <Telefonos /> },
      { path: '/notificaciones', element: <Notificaciones /> },
      {
        path: '/sistema-de-diseno',
        element: <SistemaDiseno />,
      },
      { path: '*', element: <NoEncontrada /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
