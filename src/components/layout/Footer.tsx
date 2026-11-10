import { Link } from 'react-router-dom'
import { Clock, Facebook, Instagram, Mail, MapPin, Phone, Twitter, Youtube, type LucideIcon } from 'lucide-react'
import { municipio } from '@/config/municipio'
import { Logo } from './Logo'

const iconosRed: Record<string, LucideIcon> = { instagram: Instagram, facebook: Facebook, youtube: Youtube, x: Twitter }

export function Footer() {
  const { contacto, horarios, redes } = municipio
  return (
    <footer className="mt-12 border-t border-line/70 bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-10">
        <div className="space-y-3 lg:col-span-1">
          <Logo />
          <p className="text-sm text-muted">
            {municipio.nombreApp}: los servicios de la municipalidad, en tu bolsillo.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-ink">Contacto</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-muted">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden />
              {contacto.direccion}
            </li>
            <li>
              <a href={contacto.telefonoHref} className="flex gap-2.5 hover:text-ink">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden />
                {contacto.telefono}
              </a>
            </li>
            <li>
              <a href={`mailto:${contacto.email}`} className="flex gap-2.5 break-all hover:text-ink">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden />
                {contacto.email}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold text-ink">Horarios de atención</h2>
          <p className="mt-3 flex gap-2.5 text-sm text-muted">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden />
            {horarios.atencion}
          </p>
          <p className="mt-2 text-sm text-muted">Guardia municipal las 24 h al {contacto.telefono}.</p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-ink">Seguinos</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {redes.map((r) => {
              const Icon = iconosRed[r.red]
              return (
                <li key={r.red}>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${r.etiqueta}: ${r.usuario}`}
                    className="grid h-11 w-11 place-items-center rounded-xl border border-line text-muted transition-colors hover:border-primary/30 hover:bg-primary-soft hover:text-primary-ink"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      <div className="border-t border-line/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <p>
            © {new Date().getFullYear()} {municipio.nombreCompleto}, {municipio.provincia}.
            {municipio.modoDemo && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">Versión de demostración: los datos son ficticios</span>}
          </p>
          <Link to="/sistema-de-diseno" className="font-semibold hover:text-ink">
            Sistema de diseño
          </Link>
        </div>
      </div>
    </footer>
  )
}
