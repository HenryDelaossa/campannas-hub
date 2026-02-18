import { ApplicationDialog } from '@/features/applications/components/ApplicationDialog'
import { useCreateApplication, useMyApplications } from '@/features/applications/hooks/use-applications-api'
import { LoginDialog } from '@/features/auth/components/LoginDialog'
import { RegisterDialog } from '@/features/auth/components/RegisterDialog'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { useCampaign } from '@/features/campaigns/hooks/use-campaigns-api'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Progress } from '@/shared/components/ui/progress'
import { canApplyToCampaign, formatDate, getCampaignStatus } from '@/shared/lib/auth/auth'
import {
  ArrowLeftIcon,
  CalendarCheckIcon,
  CircleNotchIcon,
  ClockIcon,
  FileTextIcon,
  ShareIcon,
  UsersIcon
} from '@phosphor-icons/react'
import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

interface CampaignDetailViewProps {
  campaignId: string
  onBack: () => void
}

export function CampaignDetailView({ campaignId, onBack }: CampaignDetailViewProps) {
  const { user, isAuthenticated } = useAuth()
  const { data: campaign, isLoading } = useCampaign(campaignId)
  const { data: applicationsData } = useMyApplications(isAuthenticated)
  const createApplication = useCreateApplication()
  const [showApplication, setShowApplication] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [isProcessingApplication, setIsProcessingApplication] = useState(false)

  // Al montar, verificar si hay una aplicación pendiente desde el login
  useEffect(() => {
    const pendingCampaignId = localStorage.getItem('pendingApplicationCampaignId')
    
    if (isAuthenticated && pendingCampaignId === campaignId && campaign) {
      setIsProcessingApplication(true)
      const hasFormFields = campaign.formFields?.length > 0
      
      if (hasFormFields) {
        setShowApplication(true)
        setIsProcessingApplication(false)
      } else {
        createApplication.mutate(
          { campaignId: campaign.id, formData: {} },
          {
            onSuccess: () => {
              toast.success('¡Aplicación enviada con éxito!')
              setIsProcessingApplication(false)
            },
            onError: () => {
              setIsProcessingApplication(false)
            }
          }
        )
      }
      // Limpiar localStorage después de procesar
      localStorage.removeItem('pendingApplicationCampaignId')
    }
  }, [isAuthenticated, campaign, campaignId, createApplication])

  // Resetear estado de procesamiento cuando se cierra el login sin autenticarse
  useEffect(() => {
    if (!showLogin && !isAuthenticated) {
      setIsProcessingApplication(false)
    }
  }, [showLogin, isAuthenticated])

  const hasApplied = useMemo(() => {
    if (!user || !applicationsData?.applications) return false
    return applicationsData.applications.some(app => app.campaignId === campaignId)
  }, [user, applicationsData, campaignId])

  if (isLoading) {
    return (
      <div className="container max-w-4xl mx-auto py-8 px-4">
        <div className="text-center py-12 text-muted-foreground">
          Cargando campaña...
        </div>
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="container max-w-4xl mx-auto py-8 px-4">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold mb-2">Campaña no encontrada</h2>
          <p className="text-muted-foreground mb-6">La campaña que buscas no existe o ha sido eliminada.</p>
          <Button onClick={onBack}>
            <ArrowLeftIcon size={20} className="mr-2" />
            Volver a Campañas
          </Button>
        </div>
      </div>
    )
  }

  const status = getCampaignStatus(campaign)
  const canApply = canApplyToCampaign(campaign)
  const participantPercentage = (campaign.currentParticipants / campaign.participantLimit) * 100

  const statusConfig = {
    active: { label: 'Activa', className: 'bg-accent text-accent-foreground' },
    full: { label: 'Llena', className: 'bg-secondary text-secondary-foreground' },
    expired: { label: 'Expirada', className: 'bg-muted text-muted-foreground' },
    upcoming: { label: 'Próxima', className: 'bg-primary text-primary-foreground' }
  }

  const handleShare = () => {
    const url = `${window.location.origin}${window.location.pathname}#/campaign/${campaignId}`
    navigator.clipboard.writeText(url).then(() => {
      toast.success('¡URL de la campaña copiada al portapapeles!')
    }).catch(() => {
      toast.error('Error al copiar la URL')
    })
  }

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      setIsProcessingApplication(true)
      localStorage.setItem('pendingApplicationCampaignId', campaignId)
      setShowLogin(true)
    } else {
      // Usuario ya autenticado, verificar si tiene preguntas
      if (!campaign) return
      
      const hasFormFields = campaign.formFields?.length > 0
      
      if (hasFormFields) {
        setShowApplication(true)
      } else {
        // Sin preguntas, aplicar directamente
        createApplication.mutate(
          { campaignId: campaign.id, formData: {} },
          {
            onSuccess: () => {
              toast.success('¡Aplicación enviada con éxito!')
            }
          }
        )
      }
    }
  }

  const startDate = new Date(campaign.startDate)
  const endDate = new Date(campaign.endDate)
  const now = new Date()
  const totalDuration = endDate.getTime() - startDate.getTime()
  const elapsed = now.getTime() - startDate.getTime()
  const timeProgress = Math.max(0, Math.min(100, (elapsed / totalDuration) * 100))

  return (
    <>
      <div className="w-full max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-4 lg:py-5 2xl:py-8 flex flex-col gap-3 lg:gap-4 2xl:gap-6">
        <div className="flex items-center justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={onBack} className="flex-shrink-0">
            <ArrowLeftIcon size={18} className="mr-1 md:mr-2" />
            <span className="hidden sm:inline">Volver a Campañas</span>
            <span className="sm:hidden">Volver</span>
          </Button>
          <Button variant="outline" size="sm" onClick={handleShare} className="flex-shrink-0">
            <ShareIcon size={18} className="mr-1 md:mr-2" />
            <span className="hidden sm:inline">Compartir</span>
            <span className="sm:hidden"><ShareIcon size={18} /></span>
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className={hasApplied ? 'border-accent border-2' : ''}>
            <CardHeader className="pb-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-xl md:text-2xl lg:text-3xl leading-tight">{campaign.title}</CardTitle>
                  <Badge className={`${statusConfig[status].className} flex-shrink-0 text-xs`}>
                    {statusConfig[status].label}
                  </Badge>
                </div>
                {campaign.category && (
                  <Badge variant="outline" className="w-fit text-xs">
                    {campaign.category}
                  </Badge>
                )}
                <CardDescription className="text-sm md:text-base">
                  {campaign.description}
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 lg:space-y-6 2xl:space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4 2xl:gap-6">
                <Card className="bg-muted/50">
                  <CardContent className="pt-4 md:pt-6 space-y-3 md:space-y-4">
                    <div className="flex items-center gap-2 md:gap-3 text-muted-foreground">
                      <UsersIcon size={20} className="md:w-6 md:h-6 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs md:text-sm font-medium">Participantes</div>
                        <div className="text-lg md:text-2xl font-semibold text-foreground truncate">
                          {campaign.currentParticipants} / {campaign.participantLimit}
                        </div>
                      </div>
                    </div>
                    <Progress value={participantPercentage} className="h-2 md:h-3" />
                    <div className="text-xs text-muted-foreground">
                      {campaign.participantLimit - campaign.currentParticipants} cupos disponibles
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-muted/50">
                  <CardContent className="pt-4 md:pt-6 space-y-3 md:space-y-4">
                    <div className="flex items-center gap-2 md:gap-3 text-muted-foreground">
                      <CalendarCheckIcon size={20} className="md:w-6 md:h-6 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs md:text-sm font-medium">Duración</div>
                        <div className="text-xs md:text-base font-semibold text-foreground break-words">
                          {formatDate(campaign.startDate)} - {formatDate(campaign.endDate)}
                        </div>
                      </div>
                    </div>
                    {status === 'active' && (
                      <>
                        <Progress value={timeProgress} className="h-2 md:h-3" />
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <ClockIcon size={14} />
                          Campaña en progreso
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div>
                <h3 className="text-base lg:text-lg font-semibold mb-2 lg:mb-3 flex items-center gap-2">
                  <FileTextIcon size={20} className="md:w-6 md:h-6" />
                  Formulario de Aplicación
                </h3>
                <Card className="bg-muted/50">
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      {campaign.formFields && campaign.formFields.length > 0 ? (
                        <>
                          <p className="text-sm text-muted-foreground mb-4">
                            Esta campaña requiere la siguiente información:
                          </p>
                          <div className="space-y-2">
                            {campaign.formFields.map((field, index) => (
                              <div 
                                key={field.id} 
                                className="flex items-center gap-3 p-3 bg-background rounded-md"
                              >
                                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold">
                                  {index + 1}
                                </div>
                                <div className="flex-1">
                                  <div className="font-medium">{field.label}</div>
                                  <div className="text-xs text-muted-foreground capitalize">
                                    {field.type} {field.required && '(Requerido)'}
                                  </div>
                                </div>
                                {field.required && (
                                  <Badge variant="outline" className="text-xs">Requerido</Badge>
                                )}
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          <p className="text-base">Esta campaña no requiere información adicional</p>
                          <p className="text-sm mt-2">Solo haz clic en aplicar para participar</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="pt-4">
                {hasApplied ? (
                  <Button variant="outline" className="w-full h-9 lg:h-10 2xl:h-12 text-sm" disabled>
                    Ya has Aplicado
                  </Button>
                ) : canApply && isAuthenticated ? (
                  <Button 
                    onClick={handleApplyClick} 
                    className="w-full h-9 lg:h-10 2xl:h-12 text-sm"
                    disabled={createApplication.isPending || isProcessingApplication}
                  >
                    {createApplication.isPending || isProcessingApplication ? (
                      <>
                        <CircleNotchIcon size={20} className="mr-2 animate-spin md:w-6 md:h-6" />
                        Aplicando...
                      </>
                    ) : (
                      'Aplicar a esta Campaña'
                    )}
                  </Button>
                ) : !isAuthenticated ? (
                  <Button 
                    variant="secondary" 
                    onClick={handleApplyClick} 
                    className="w-full h-9 lg:h-10 2xl:h-12 text-sm"
                    disabled={isProcessingApplication}
                  >
                    {isProcessingApplication ? (
                      <>
                        <CircleNotchIcon size={20} className="mr-2 animate-spin md:w-6 md:h-6" />
                        Procesando...
                      </>
                    ) : (
                      'Inicia Sesión para Aplicar'
                    )}
                  </Button>
                ) : status === 'upcoming' ? (
                  <Button variant="outline" className="w-full h-9 lg:h-10 text-sm" disabled>
                    Campaña Aún No Iniciada
                  </Button>
                ) : status === 'full' ? (
                  <Button variant="outline" className="w-full h-9 lg:h-10 text-sm" disabled>
                    Campaña Llena
                  </Button>
                ) : (
                  <Button variant="outline" className="w-full h-9 lg:h-10 text-sm" disabled>
                    Campaña Finalizada
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <ApplicationDialog
        campaign={campaign}
        open={showApplication}
        onOpenChange={setShowApplication}
        onSuccess={() => {
          setShowApplication(false)
          toast.success('¡Aplicación enviada con éxito!')
        }}
      />

      <LoginDialog
        open={showLogin}
        onOpenChange={(open) => {
          setShowLogin(open)
          // Si se cierra el dialog, no resetear pendingApplication inmediatamente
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
          // Si se cierra el dialog, no resetear pendingApplication inmediatamente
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
