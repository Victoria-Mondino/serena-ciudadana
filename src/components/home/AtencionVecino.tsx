import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Card } from '@/components/ui'
import { municipio } from '@/config/municipio'

export function AtencionVecino() {
  const { contacto, horarios } = municipio
  return (
    <Card>
      <h2 className="text-base font-bold text-ink">Atención al vecino</h2>
      <ul className="mt-3 space-y-3 text-sm">
        <li className="flex gap-3 text-muted">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden />
          {horarios.atencion}
        </li>
        <li className="flex gap-3 text-muted">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden />
          {contacto.direccion}
        </li>
      </ul>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <a href={contacto.telefonoHref} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-ink hover:bg-surface-2">
          <Phone className="h-4 w-4" aria-hidden /> Llamar
        </a>
        <a href={contacto.whatsappHref} target="_blank" rel="noreferrer" className="flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 text-sm font-semibold text-white hover:bg-emerald-800">
          <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
        </a>
      </div>
    </Card>
  )
}
