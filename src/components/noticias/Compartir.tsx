import { Facebook, Link2, MessageCircle, Share2, Twitter } from 'lucide-react'
import { useToast } from '@/context/ToastContext'
import { cn } from '@/lib/cn'

export function useCompartir() {
  const toast = useToast()
  return async (titulo: string, url: string) => {
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, url })
        return
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      toast({ title: 'Enlace copiado', description: 'Ya lo podés pegar donde quieras.' })
    } catch {
      toast({ tone: 'error', title: 'No pudimos copiar el enlace' })
    }
  }
}

export function BarraCompartir({ titulo, url, className }: { titulo: string; url: string; className?: string }) {
  const toast = useToast()
  const compartir = useCompartir()
  const texto = encodeURIComponent(`${titulo} ${url}`)
  const u = encodeURIComponent(url)

  const redes = [
    { label: 'WhatsApp', icon: MessageCircle, href: `https://wa.me/?text=${texto}`, color: 'hover:bg-emerald-600 hover:text-white hover:border-emerald-600' },
    { label: 'Facebook', icon: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, color: 'hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2]' },
    { label: 'X', icon: Twitter, href: `https://x.com/intent/post?text=${texto}`, color: 'hover:bg-black hover:text-white hover:border-black' },
  ]

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <button
        type="button"
        onClick={() => compartir(titulo, url)}
        className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-fg hover:bg-primary/90 active:scale-[0.97]"
      >
        <Share2 className="h-4 w-4" aria-hidden /> Compartir
      </button>
      {redes.map(({ label, icon: Icon, href, color }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={`Compartir en ${label}`}
          title={`Compartir en ${label}`}
          className={cn('grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface text-muted transition-colors', color)}
        >
          <Icon className="h-5 w-5" />
        </a>
      ))}
      <button
        type="button"
        aria-label="Copiar enlace"
        title="Copiar enlace"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url)
            toast({ title: 'Enlace copiado' })
          } catch {
            toast({ tone: 'error', title: 'No pudimos copiar el enlace' })
          }
        }}
        className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface text-muted transition-colors hover:bg-surface-2 hover:text-ink"
      >
        <Link2 className="h-5 w-5" />
      </button>
    </div>
  )
}
