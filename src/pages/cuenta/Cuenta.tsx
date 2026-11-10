import { useAuth } from '@/context/AuthContext'
import Ingresar from './Ingresar'
import Invitado from './Invitado'
import Perfil from './Perfil'

export default function Cuenta() {
  const { usuario, invitado } = useAuth()
  if (usuario) return <Perfil usuario={usuario} />
  if (invitado) return <Invitado />
  return <Ingresar />
}
