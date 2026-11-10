import { motion } from 'framer-motion'
import { HomeHero } from '@/components/home/HomeHero'
import { AvisosBanner } from '@/components/home/AvisosBanner'
import { ResumenCuenta } from '@/components/home/ResumenCuenta'
import { AccesosRapidos } from '@/components/home/AccesosRapidos'
import { NoticiasGrid } from '@/components/home/NoticiasGrid'
import { HoyEnBarrios } from '@/components/home/HoyEnBarrios'
import { Emergencias } from '@/components/home/Emergencias'
import { AtencionVecino } from '@/components/home/AtencionVecino'
import { CamaraEnVivo } from '@/components/home/CamaraEnVivo'
import { useClima } from '@/hooks/useClima'
import { useEffect } from 'react'
import { municipio } from '@/config/municipio'

const entrada = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.05 * i, duration: 0.35, ease: [0.22, 1, 0.36, 1] } }),
}

export default function Inicio() {
  const clima = useClima()
  useEffect(() => {
    document.title = `${municipio.nombreApp} · ${municipio.nombreCompleto}`
  }, [])
  const bloques = [
    <AvisosBanner key="avisos" clima={clima.clima} />,
    <ResumenCuenta key="resumen" />,
    <AccesosRapidos key="accesos" />,
    <div key="barrios-camara" className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0">
        <HoyEnBarrios />
      </div>
      <div className="min-w-0">
        <CamaraEnVivo />
      </div>
    </div>,
    <NoticiasGrid key="noticias" />,
    <div key="contacto" className="grid gap-4 md:grid-cols-2">
      <Emergencias />
      <AtencionVecino />
    </div>,
  ]

  return (
    <>
      <HomeHero clima={clima} />
      <div className="relative z-10 mx-auto -mt-16 max-w-6xl space-y-7 px-4 sm:px-6 lg:px-10">
        {bloques.map((b, i) => (
          <motion.div key={i} custom={i} variants={entrada} initial="hidden" animate="show">
            {b}
          </motion.div>
        ))}
      </div>
    </>
  )
}
