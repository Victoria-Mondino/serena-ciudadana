import { Compass, Home } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ButtonLink, Card, EmptyState } from '@/components/ui'

export default function NoEncontrada() {
  return (
    <>
      <PageHeader title="Página no encontrada" back />
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10">
        <Card padding="none">
          <EmptyState
            icon={<Compass className="h-7 w-7" />}
            title="No encontramos lo que buscabas"
            description="Puede que el enlace esté mal escrito o que la página ya no exista."
            action={
              <ButtonLink to="/" leftIcon={<Home className="h-4 w-4" />}>
                Ir al inicio
              </ButtonLink>
            }
          />
        </Card>
      </div>
    </>
  )
}
