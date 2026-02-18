import { useAuth } from '@/features/auth/hooks/use-auth'
import { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

interface ProtectedRouteProps {
  children: ReactNode
  requireAdmin?: boolean
}

export function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return null // O un spinner si prefieres
  }

  if (!isAuthenticated) {
    // Redirigir a home pero guardar la ubicación intentada
    return <Navigate to="/" state={{ from: location }} replace />
  }

  if (requireAdmin && user?.role !== 'admin') {
    // Redirigir a home si no es admin
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
