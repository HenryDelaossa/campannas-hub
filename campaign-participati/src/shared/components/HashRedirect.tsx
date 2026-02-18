import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * Componente que redirige URLs antiguas con hash (#/ruta) a las nuevas URLs limpias (/ruta)
 * Esto mantiene compatibilidad con enlaces antiguos guardados o compartidos
 */
export function HashRedirect() {
  const navigate = useNavigate()

  useEffect(() => {
    // Verificar si hay un hash en la URL
    const hash = window.location.hash
    
    if (hash && hash.startsWith('#/')) {
      // Extraer la ruta del hash (remover el #)
      const path = hash.substring(1)
      
      // Limpiar el hash de la URL
      window.history.replaceState(null, '', window.location.pathname)
      
      // Navegar a la ruta limpia
      navigate(path, { replace: true })
    }
  }, [navigate])

  return null // Este componente no renderiza nada
}
