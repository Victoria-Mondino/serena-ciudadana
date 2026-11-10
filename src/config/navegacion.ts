import {
  Bell,
  CalendarClock,
  Camera,
  CarFront,
  FileText,
  Home,
  LayoutGrid,
  MessageSquareWarning,
  Newspaper,
  Phone,
  Receipt,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

export interface ItemNav {
  to: string
  label: string
  icon: LucideIcon
  descripcion?: string
}

/** Barra inferior (celular). "Más" abre una hoja con el resto. */
export const navInferior: ItemNav[] = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/noticias', label: 'Noticias', icon: Newspaper },
  { to: '/turnos', label: 'Turnos', icon: CalendarClock },
  { to: '/cuenta', label: 'Mi Cuenta', icon: UserRound },
]

export const navMas: ItemNav[] = [
  { to: '/camara', label: 'Cámara en vivo', icon: Camera, descripcion: 'Mirá la ciudad en tiempo real' },
  { to: '/tramites', label: 'Trámites', icon: FileText, descripcion: 'Guía con requisitos y costos' },
  { to: '/reclamos', label: 'Reclamos', icon: MessageSquareWarning, descripcion: 'Baches, luminarias, residuos' },
  { to: '/telefonos', label: 'Teléfonos útiles', icon: Phone, descripcion: 'Emergencias y dependencias' },
  { to: '/deudas', label: 'Deudas e impuestos', icon: Receipt, descripcion: 'Consultá y pagá tus tasas' },
  { to: '/licencia', label: 'Licencia de conducir', icon: CarFront, descripcion: 'Requisitos y simulador' },
  { to: '/notificaciones', label: 'Notificaciones', icon: Bell, descripcion: 'Avisos de turnos y vencimientos' },
]

export const iconoMas = LayoutGrid

/** Sidebar (escritorio), agrupada */
export const navLateral: { titulo: string; items: ItemNav[] }[] = [
  { titulo: 'Principal', items: [...navInferior, { to: '/notificaciones', label: 'Notificaciones', icon: Bell }] },
  {
    titulo: 'Servicios',
    items: [
      { to: '/deudas', label: 'Deudas e impuestos', icon: Receipt },
      { to: '/licencia', label: 'Licencia de conducir', icon: CarFront },
      { to: '/tramites', label: 'Trámites', icon: FileText },
      { to: '/reclamos', label: 'Reclamos', icon: MessageSquareWarning },
    ],
  },
  {
    titulo: 'Ciudad',
    items: [
      { to: '/camara', label: 'Cámara en vivo', icon: Camera },
      { to: '/telefonos', label: 'Teléfonos útiles', icon: Phone },
    ],
  },
]
