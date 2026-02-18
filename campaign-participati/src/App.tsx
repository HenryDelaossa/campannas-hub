import { AuthProvider, useAuth } from '@/features/auth/hooks/use-auth'
import { HashRedirect } from '@/shared/components/HashRedirect'
import { Header } from '@/shared/components/Header'
import { NotFound } from '@/shared/components/NotFound'
import { ProtectedRoute } from '@/shared/components/ProtectedRoute'
import { Toaster } from '@/shared/components/ui/sonner'
import { MegaphoneIcon } from '@phosphor-icons/react'
import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'

// lazy imports para code splitting por ruta
const AdminView = lazy(() => import('@/features/admin/components/AdminView/AdminView').then(m => ({ default: m.AdminView })))
const MyApplicationsView = lazy(() => import('@/features/applications/components/MyApplicationsView').then(m => ({ default: m.MyApplicationsView })))
const ChangePasswordDialog = lazy(() => import('@/features/auth/components/ChangePasswordDialog').then(m => ({ default: m.ChangePasswordDialog })))
const CampaignDetailView = lazy(() => import('@/features/campaigns/components/CampaignDetailView').then(m => ({ default: m.CampaignDetailView })))
const CampaignsView = lazy(() => import('@/features/campaigns/components/CampaignsView').then(m => ({ default: m.CampaignsView })))

// Al recargar una ruta protegida, ProtectedRoute guarda `from` en el state.
// Este componente lo detecta y redirige de vuelta.
function RestoreRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: Location })?.from

  if (isAuthenticated && from && from.pathname !== '/') {
    return <Navigate to={from.pathname} replace />
  }

  return <>{children}</>
}

function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  if (!id) {
    navigate('/')
    return null
  }

  return <CampaignDetailView campaignId={id} onBack={() => navigate('/')} />
}

function AppContent() {
  const { isLoading, showChangePassword, forceChangePassword, closeChangePassword, onPasswordChanged, isAuthenticated } = useAuth()

  // tokens viejos que quedaron de versiones anteriores con localStorage
  useEffect(() => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('refreshToken')
  }, [])

  // esperar a que `/auth/me` responda antes de renderizar rutas
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <MegaphoneIcon size={64} weight="fill" className="text-accent mx-auto animate-pulse" />
          <div className="text-xl font-semibold text-muted-foreground">
            Cargando...
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <HashRedirect />
      <Header />
      
      <main>
        
        <Suspense fallback={
          <div className="w-full px-4 md:px-6 lg:px-8 2xl:px-16 py-4 lg:py-5">
            {/* skeleton header */}
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="space-y-2">
                <div className="h-5 w-40 rounded-md bg-muted animate-pulse" />
                <div className="h-3 w-56 rounded-md bg-muted animate-pulse" />
              </div>
              <div className="h-9 w-9 rounded-md bg-muted animate-pulse flex-shrink-0" />
            </div>
            {/* skeleton card */}
            <div className="rounded-xl border bg-card animate-pulse">
              <div className="px-4 lg:px-5 pb-2 pt-3 flex flex-col sm:flex-row items-start justify-between gap-3">
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-3/4 rounded bg-muted" />
                  <div className="h-3 w-full rounded bg-muted" />
                  <div className="h-3 w-5/6 rounded bg-muted" />
                </div>
                <div className="h-5 w-14 rounded-full bg-muted flex-shrink-0" />
              </div>
              <div className="px-4 lg:px-5 pb-3 flex flex-col gap-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="h-3 w-40 rounded bg-muted" />
                  <div className="h-3 w-36 rounded bg-muted" />
                </div>
                <div className="flex gap-2 pt-1">
                  <div className="h-8 w-20 rounded-md bg-muted" />
                  <div className="h-8 w-20 rounded-md bg-muted" />
                </div>
              </div>
            </div>
          </div>
        }>
          <Routes>
            <Route path="/" element={
              <RestoreRoute>
                <CampaignsView />
              </RestoreRoute>
            } />
            <Route path="/campaign/:id" element={<CampaignDetailPage />} />
            <Route
              path="/my-applications"
              element={
                <ProtectedRoute>
                  <MyApplicationsView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminView />
                </ProtectedRoute>
              }
            />
            
            {/* 404 al final */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      {/* dialog de cambio de contraseña (voluntario o forzado por expiración) */}
      {isAuthenticated && (
        <ChangePasswordDialog
          open={showChangePassword}
          onOpenChange={(open) => { if (!open) closeChangePassword() }}
          forced={forceChangePassword}
          onSuccess={(newPasswordStatus) => onPasswordChanged(newPasswordStatus)}
        />
      )}
      <Toaster 
        position="top-right" 
        duration={4000}
        richColors
      />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App