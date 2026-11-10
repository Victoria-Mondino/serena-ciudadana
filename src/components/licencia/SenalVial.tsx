export type TipoSenal = 'pare' | 'ceda' | 'max40' | 'noestacionar' | 'contramano' | 'noizquierda' | 'escuela'

const nombres: Record<TipoSenal, string> = {
  pare: 'Señal octogonal roja con la palabra PARE',
  ceda: 'Señal triangular invertida con borde rojo',
  max40: 'Señal circular con borde rojo y el número 40',
  noestacionar: 'Señal circular con borde rojo y una letra E tachada',
  contramano: 'Señal circular roja con una barra blanca horizontal',
  noizquierda: 'Señal circular con borde rojo y una flecha de giro a la izquierda tachada',
  escuela: 'Señal amarilla en forma de rombo con dos niños',
}

const ROJO = '#D7263D'

/** Señales viales argentinas dibujadas en SVG (sin imágenes externas) */
export function SenalVial({ tipo, size = 120 }: { tipo: TipoSenal; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={nombres[tipo]} className="drop-shadow-md">
      {tipo === 'pare' && (
        <>
          <polygon points="30,3 70,3 97,30 97,70 70,97 30,97 3,70 3,30" fill="#fff" />
          <polygon points="31.5,7 68.5,7 93,31.5 93,68.5 68.5,93 31.5,93 7,68.5 7,31.5" fill={ROJO} />
          <text x="50" y="59" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="25" fill="#fff" letterSpacing="1">
            PARE
          </text>
        </>
      )}
      {tipo === 'ceda' && (
        <>
          <polygon points="4,10 96,10 50,92" fill={ROJO} strokeLinejoin="round" stroke={ROJO} strokeWidth="4" />
          <polygon points="20,19 80,19 50,73" fill="#fff" />
        </>
      )}
      {(tipo === 'max40' || tipo === 'noestacionar' || tipo === 'noizquierda') && (
        <>
          <circle cx="50" cy="50" r="46" fill={ROJO} />
          <circle cx="50" cy="50" r="36" fill="#fff" />
        </>
      )}
      {tipo === 'max40' && (
        <text x="50" y="62" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="34" fill="#111">
          40
        </text>
      )}
      {tipo === 'noestacionar' && (
        <>
          <text x="50" y="63" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="38" fill="#111">
            E
          </text>
          <line x1="25" y1="25" x2="75" y2="75" stroke={ROJO} strokeWidth="8" />
        </>
      )}
      {tipo === 'noizquierda' && (
        <>
          <path d="M60 76 V48 a10 10 0 0 0 -10 -10 H38" fill="none" stroke="#111" strokeWidth="8" />
          <polygon points="26,38 40,27 40,49" fill="#111" />
          <line x1="25" y1="25" x2="75" y2="75" stroke={ROJO} strokeWidth="8" />
        </>
      )}
      {tipo === 'contramano' && (
        <>
          <circle cx="50" cy="50" r="46" fill={ROJO} />
          <rect x="20" y="42" width="60" height="16" rx="2" fill="#fff" />
        </>
      )}
      {tipo === 'escuela' && (
        <>
          <polygon points="50,3 97,50 50,97 3,50" fill="#111" />
          <polygon points="50,9 91,50 50,91 9,50" fill="#FFD100" />
          <circle cx="40" cy="34" r="5.5" fill="#111" />
          <circle cx="60" cy="38" r="4.5" fill="#111" />
          <path d="M34 42 h12 l2 18 h-4 l-2 12 h-4 l-1 -12 h-4 z" fill="#111" />
          <path d="M55 45 h10 l2 14 h-3 l-2 10 h-4 l-1 -10 h-3 z" fill="#111" />
        </>
      )}
    </svg>
  )
}
