import { ApplicationDialog } from '@/features/applications/components/ApplicationDialog'
import { useCreateApplication, useMyApplications } from '@/features/applications/hooks/use-applications-api'
import { LoginDialog } from '@/features/auth/components/LoginDialog'
import { RegisterDialog } from '@/features/auth/components/RegisterDialog'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { useCampaigns } from '@/features/campaigns/hooks/use-campaigns-api'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { useDebounce } from '@/shared/hooks/use-debounce'
import { getCampaignStatus } from '@/shared/lib/auth/auth'
import { Campaign } from '@/shared/types'
import { ArrowClockwiseIcon, CaretLeftIcon, CaretRightIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CampaignCard } from './CampaignCard'

export function CampaignsView() {
  const { user, isAuthenticated } = useAuth()
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 400)
  const [page, setPage] = useState(1)
  const [activeTab, setActiveTab] = useState('all')
  
  const limit = 9 // 3x3 grid
  
  const { data: campaignsData, isLoading, refetch: refetchCampaigns } = useCampaigns({ 
    enabled: 'true', 
    search: debouncedSearch,
    page,
    limit,
  })
  
  const { data: applicationsData, refetch: refetchApplications } = useMyApplications(isAuthenticated)
  const createApplication = useCreateApplication()
  const [applicationCampaign, setApplicationCampaign] = useState<Campaign | null>(null)
  const [showApplication, setShowApplication] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [processingCampaignId, setProcessingCampaignId] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const navigate = useNavigate()

  const campaigns = campaignsData?.campaigns || []
  const total = campaignsData?.total || 0
  const totalPages = Math.ceil(total / limit)
  const applications = applicationsData?.applications || []

  // Después del login, aplicar automáticamente o mostrar formulario según tenga preguntas
  useEffect(() => {
    const pendingCampaignId = localStorage.getItem('pendingApplicationCampaignId')
    
    if (isAuthenticated && pendingCampaignId && campaigns.length > 0) {
      const campaign = campaigns.find(c => c.id === pendingCampaignId)
      
      if (campaign) {
        setProcessingCampaignId(campaign.id)
        const hasFormFields = campaign.formFields?.length > 0
        
        if (hasFormFields) {
          setApplicationCampaign(campaign)
          setShowApplication(true)
          setProcessingCampaignId(null)
        } else {
          createApplication.mutate(
            { campaignId: campaign.id, formData: {} },
            {
              onSuccess: () => {
                setProcessingCampaignId(null)
              },
              onError: () => {
                setProcessingCampaignId(null)
              }
            }
          )
        }
        // Limpiar localStorage después de procesar
        localStorage.removeItem('pendingApplicationCampaignId')
      }
    }
  }, [isAuthenticated, campaigns, createApplication])

  // Resetear estado de procesamiento cuando se cierra el login sin autenticarse
  useEffect(() => {
    if (!showLogin && !isAuthenticated) {
      setProcessingCampaignId(null)
    }
  }, [showLogin, isAuthenticated])

  const userApplications = useMemo(() => {
    if (!user || !applications) return new Set()
    return new Set(
      applications.map(app => app.campaignId)
    )
  }, [user, applications])

  const categorizedCampaigns = useMemo(() => {
    if (!campaigns || campaigns.length === 0) return { all: [], active: [], upcoming: [], closed: [] }

    return {
      all: campaigns,
      active: campaigns.filter(c => getCampaignStatus(c) === 'active'),
      upcoming: campaigns.filter(c => getCampaignStatus(c) === 'upcoming'),
      closed: campaigns.filter(c => {
        const status = getCampaignStatus(c)
        return status === 'full' || status === 'expired'
      })
    }
  }, [campaigns])

  const handleSearchChange = (value: string) => {
    setSearch(value)
    // el reset de página lo maneja el useEffect de debouncedSearch
  }

  // volver a pág 1 cuando cambia el término de búsqueda
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  const handleTabChange = (value: string) => {
    setActiveTab(value)
    setPage(1) // Reset to first page on tab change
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await Promise.all([
        refetchCampaigns(),
        isAuthenticated ? refetchApplications() : Promise.resolve()
      ])
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleApplyClick = (campaign: Campaign) => {
    if (!isAuthenticated) {
      setProcessingCampaignId(campaign.id)
      localStorage.setItem('pendingApplicationCampaignId', campaign.id)
      setShowLogin(true)
    } else {
      // Usuario ya autenticado, verificar si tiene preguntas
      const hasFormFields = campaign.formFields?.length > 0
      
      if (hasFormFields) {
        setApplicationCampaign(campaign)
        setShowApplication(true)
      } else {
        // Sin preguntas, aplicar directamente
        createApplication.mutate(
          { campaignId: campaign.id, formData: {} }
        )
      }
    }
  }

  const handleViewDetails = (campaignId: string) => {
    navigate(`/campaign/${campaignId}`)
  }

  const renderCampaignGrid = (campaignList: Campaign[]) => {
    if (isLoading) {
      return (
        <div className="text-center py-12 text-muted-foreground">
          Cargando campañas...
        </div>
      )
    }

    if (campaignList.length === 0) {
      return (
        <div className="text-center py-12 text-muted-foreground">
         No se encontraron campañas{search ? ' con ese criterio de búsqueda' : ' en esta categoría'}
        </div>
      )
    }

    return (
      <>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 lg:gap-4 2xl:gap-5">
          {campaignList.map(campaign => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onApply={() => handleApplyClick(campaign)}
              onViewDetails={() => handleViewDetails(campaign.id)}
              hasApplied={userApplications.has(campaign.id)}
              isAuthenticated={isAuthenticated}
              isApplying={processingCampaignId === campaign.id || (createApplication.isPending && createApplication.variables?.campaignId === campaign.id)}
            />
          ))}
        </div>

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-1 sm:gap-2 mt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              className="h-8 w-8 p-0 sm:h-9 sm:w-9"
            >
              <CaretLeftIcon size={16} />
            </Button>
            
            <div className="flex items-center gap-1 sm:gap-2">
              {Array.from({ length: Math.min(totalPages <= 3 ? totalPages : 3, totalPages) }, (_, i) => {
                let pageNum: number
                const maxVisible = window.innerWidth < 640 ? 3 : 5
                
                if (totalPages <= maxVisible) {
                  pageNum = i + 1
                } else if (page <= Math.ceil(maxVisible / 2)) {
                  pageNum = i + 1
                } else if (page >= totalPages - Math.floor(maxVisible / 2)) {
                  pageNum = totalPages - (maxVisible - 1) + i
                } else {
                  pageNum = page - Math.floor(maxVisible / 2) + i
                }

                return (
                  <Button
                    key={pageNum}
                    variant={page === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(pageNum)}
                    className="h-8 min-w-[2rem] px-2 sm:h-9 sm:min-w-[2.25rem]"
                  >
                    {pageNum}
                  </Button>
                )
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(page + 1)}
              disabled={page === totalPages}
              className="h-8 w-8 p-0 sm:h-9 sm:w-9"
            >
              <CaretRightIcon size={16} />
            </Button>
          </div>
        )}
      </>
    )
  }

  return (
    <>
      <div className="w-full px-4 md:px-6 lg:px-8 2xl:px-16 py-4 lg:py-5 2xl:py-8 flex flex-col gap-3 lg:gap-4 2xl:gap-6">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg lg:text-xl 2xl:text-2xl font-semibold tracking-tight">Campañas</h2>
            <p className="text-xs lg:text-sm text-muted-foreground mt-0.5">
              Descubre y participa en campañas activas
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            title="Refrescar datos"
            className="flex-shrink-0"
          >
            <ArrowClockwiseIcon
              size={20}
              className={isRefreshing ? 'animate-spin' : ''}
            />
          </Button>
        </div>

        {/* Buscador */}
        <div className="relative w-full md:max-w-md">
          <MagnifyingGlassIcon 
            size={20} 
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" 
          />
          <Input
            placeholder="Buscar campañas..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-4 h-auto">
            <TabsTrigger value="all" className="text-xs sm:text-sm px-2 py-2">
              <span className="hidden sm:inline">Todas</span>
              <span className="sm:hidden">Todo</span>
              <span className="ml-1">({total})</span>
            </TabsTrigger>
            <TabsTrigger value="active" className="text-xs sm:text-sm px-2 py-2">
              <span className="hidden sm:inline">Activas</span>
              <span className="sm:hidden">Activ.</span>
              <span className="ml-1">({categorizedCampaigns.active.length})</span>
            </TabsTrigger>
            <TabsTrigger value="upcoming" className="text-xs sm:text-sm px-2 py-2">
              <span className="hidden sm:inline">Próximas</span>
              <span className="sm:hidden">Próx.</span>
              <span className="ml-1">({categorizedCampaigns.upcoming.length})</span>
            </TabsTrigger>
            <TabsTrigger value="closed" className="text-xs sm:text-sm px-2 py-2">
              <span className="hidden sm:inline">Cerradas</span>
              <span className="sm:hidden">Cerr.</span>
              <span className="ml-1">({categorizedCampaigns.closed.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-3">
            {renderCampaignGrid(categorizedCampaigns.all)}
          </TabsContent>

          <TabsContent value="active" className="mt-3">
            {renderCampaignGrid(categorizedCampaigns.active)}
          </TabsContent>

          <TabsContent value="upcoming" className="mt-3">
            {renderCampaignGrid(categorizedCampaigns.upcoming)}
          </TabsContent>

          <TabsContent value="closed" className="mt-3">
            {renderCampaignGrid(categorizedCampaigns.closed)}
          </TabsContent>
        </Tabs>
      </div>

      <ApplicationDialog
        campaign={applicationCampaign}
        open={showApplication}
        onOpenChange={setShowApplication}
        onSuccess={() => {
          setApplicationCampaign(null)
        }}
      />

      <LoginDialog
        open={showLogin}
        onOpenChange={(open) => {
          setShowLogin(open)
          // Si se cierra el dialog, no resetear selectedCampaign inmediatamente
          // El useEffect lo manejará después del login exitoso
        }}
        onSwitchToRegister={() => {
          setShowLogin(false)
          setShowRegister(true)
        }}
      />

      <RegisterDialog
        open={showRegister}
        onOpenChange={(open) => {
          setShowRegister(open)
          // Si se cierra el dialog, no resetear selectedCampaign inmediatamente
          // El useEffect lo manejará después del registro exitoso
        }}
        onSwitchToLogin={() => {
          setShowRegister(false)
          setShowLogin(true)
        }}
      />
    </>
  )
}
