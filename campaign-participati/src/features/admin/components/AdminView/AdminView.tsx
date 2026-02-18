import { CampaignFormDialog } from '@/features/campaigns/components/CampaignFormDialog'
import { useCampaigns, useCloneCampaign, useDeleteCampaign, useExportConsolidated, useExportParticipants, useUpdateCampaign } from '@/features/campaigns/hooks/use-campaigns-api'
import { FormTemplateDialog } from '@/features/form-templates/components/FormTemplateDialog/FormTemplateDialog'
import { useDeleteFormTemplate, useFormTemplates } from '@/features/form-templates/hooks/use-form-templates-api'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog"
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog"
import { Input } from '@/shared/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip"
import { formatDate, getCampaignStatus } from '@/shared/lib/auth/auth'
import { Campaign, FormTemplate } from '@/shared/types'
import { ArrowClockwiseIcon, CalendarCheckIcon, CircleNotchIcon, CopyIcon, DownloadIcon, FileDashedIcon, FileIcon, PencilIcon, PlusIcon, PowerIcon, TrashIcon } from '@phosphor-icons/react'
import { useState } from 'react'

export function AdminView() {
  const { data: campaignsData, isLoading, refetch: refetchCampaigns } = useCampaigns({})
  const { data: templatesData, isLoading: isLoadingTemplates, refetch: refetchTemplates } = useFormTemplates({})
  const updateCampaign = useUpdateCampaign()
  const deleteCampaign = useDeleteCampaign()
  const cloneCampaign = useCloneCampaign()
  const deleteTemplate = useDeleteFormTemplate()
  const exportParticipants = useExportParticipants()
  const exportConsolidated = useExportConsolidated()
  
  const [showCampaignForm, setShowCampaignForm] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [campaignToDelete, setCampaignToDelete] = useState<Campaign | null>(null)
  
  const [showTemplateForm, setShowTemplateForm] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<FormTemplate | null>(null)
  const [deleteTemplateDialogOpen, setDeleteTemplateDialogOpen] = useState(false)
  const [templateToDelete, setTemplateToDelete] = useState<FormTemplate | null>(null)
  const [showConsolidatedDialog, setShowConsolidatedDialog] = useState(false)
  
  // Estados para tracking de acciones en proceso
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [togglingCampaignId, setTogglingCampaignId] = useState<string | null>(null)
  const [cloningCampaignId, setCloningCampaignId] = useState<string | null>(null)
  const [deletingCampaignId, setDeletingCampaignId] = useState<string | null>(null)
  const [deletingTemplateId, setDeletingTemplateId] = useState<string | null>(null)
  const [exportingCampaignId, setExportingCampaignId] = useState<string | null>(null)
  const [exportingConsolidated, setExportingConsolidated] = useState(false)
  
  // Estados para filtros de consolidado
  const [filterStartDate, setFilterStartDate] = useState('')
  const [filterEndDate, setFilterEndDate] = useState('')

  const campaigns = campaignsData?.campaigns || []
  const templates = templatesData?.templates || []

  const handleEditCampaign = (campaign: Campaign) => {
    setEditingCampaign(campaign)
    setShowCampaignForm(true)
  }

  const handleCreateNew = () => {
    setEditingCampaign(null)
    setShowCampaignForm(true)
  }

  const handleToggleEnabled = async (campaign: Campaign) => {
    setTogglingCampaignId(campaign.id)
    try {
      await updateCampaign.mutateAsync({
        id: campaign.id,
        data: { enabled: !campaign.enabled }
      })
    } catch (error) {
      // Error handled by mutation
    } finally {
      setTogglingCampaignId(null)
    }
  }

  const handleCloneCampaign = async (campaign: Campaign) => {
    setCloningCampaignId(campaign.id)
    try {
      await cloneCampaign.mutateAsync(campaign.id)
    } catch (error) {
      // Error handled by mutation
    } finally {
      setCloningCampaignId(null)
    }
  }

  const handleDeleteCampaign = (campaign: Campaign) => {
    setCampaignToDelete(campaign)
    setDeleteDialogOpen(true)
  }

  const confirmDeleteCampaign = async () => {
    if (!campaignToDelete) return

    setDeletingCampaignId(campaignToDelete.id)
    try {
      await deleteCampaign.mutateAsync(campaignToDelete.id)
      setDeleteDialogOpen(false)
      setCampaignToDelete(null)
    } catch (error) {
      setDeleteDialogOpen(false)
    } finally {
      setDeletingCampaignId(null)
    }
  }

  const handleEditTemplate = (template: FormTemplate) => {
    setEditingTemplate(template)
    setShowTemplateForm(true)
  }

  const handleCreateNewTemplate = () => {
    setEditingTemplate(null)
    setShowTemplateForm(true)
  }

  const handleDeleteTemplate = (template: FormTemplate) => {
    setTemplateToDelete(template)
    setDeleteTemplateDialogOpen(true)
  }

  const confirmDeleteTemplate = async () => {
    if (!templateToDelete) return

    setDeletingTemplateId(templateToDelete.id)
    try {
      await deleteTemplate.mutateAsync(templateToDelete.id)
      setDeleteTemplateDialogOpen(false)
      setTemplateToDelete(null)
    } catch (error) {
      setDeleteTemplateDialogOpen(false)
    } finally {
      setDeletingTemplateId(null)
    }
  }

  const handleExportParticipants = async (campaign: Campaign) => {
    setExportingCampaignId(campaign.id)
    try {
      await exportParticipants.mutateAsync(campaign.id)
    } catch (error) {
      // Error handled by mutation
    } finally {
      setExportingCampaignId(null)
    }
  }

  const handleExportConsolidated = async () => {
    setExportingConsolidated(true)
    try {
      const startDate = filterStartDate ? new Date(filterStartDate).getTime() : undefined
      const endDate = filterEndDate ? new Date(filterEndDate).getTime() : undefined
      await exportConsolidated.mutateAsync({ startDate, endDate })
    } catch (error) {
      // Error handled by mutation
    } finally {
      setExportingConsolidated(false)
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await Promise.all([refetchCampaigns(), refetchTemplates()])
    } finally {
      setIsRefreshing(false)
    }
  }

  const statusConfig = {
    active: { label: 'Activa', className: 'bg-accent text-accent-foreground' },
    full: { label: 'Llena', className: 'bg-secondary text-secondary-foreground' },
    expired: { label: 'Expirada', className: 'bg-muted text-muted-foreground' },
    upcoming: { label: 'Próxima', className: 'bg-primary text-primary-foreground' }
  }

  if (isLoading || isLoadingTemplates) {
    return (
      <div className="w-full px-4 md:px-6 lg:px-8 2xl:px-16 py-4 lg:py-5">
        <div className="text-center py-12 text-muted-foreground">
          Cargando campañas...
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="w-full px-4 md:px-6 lg:px-8 2xl:px-16 py-4 lg:py-5 2xl:py-8 flex flex-col gap-3 lg:gap-4 2xl:gap-6">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg lg:text-xl 2xl:text-2xl font-semibold tracking-tight">Panel de Admin</h2>
            <p className="text-xs lg:text-sm text-muted-foreground mt-0.5">
              Gestiona campañas y formularios
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading || isLoadingTemplates}
            title="Refrescar datos"
            className="flex-shrink-0"
          >
            <ArrowClockwiseIcon
              size={20}
              className={isRefreshing ? 'animate-spin' : ''}
            />
          </Button>
        </div>

        <Tabs defaultValue="campaigns" className="w-full">
          <TabsList className="grid w-full grid-cols-2 h-auto">
            <TabsTrigger value="campaigns" className="text-xs sm:text-sm px-2 py-2">
              <CalendarCheckIcon size={16} className="mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Campañas</span>
              <span className="sm:hidden">Camps.</span>
            </TabsTrigger>
            <TabsTrigger value="templates" className="text-xs sm:text-sm px-2 py-2">
              <FileDashedIcon size={16} className="mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Plantillas</span>
              <span className="sm:hidden">Plant.</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="campaigns" className="flex flex-col gap-3 lg:gap-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <h3 className="text-base lg:text-lg font-semibold">Campañas</h3>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                {campaigns.length > 0 && (
                  <Button variant="outline" size="sm" onClick={() => setShowConsolidatedDialog(true)} className="w-full sm:w-auto text-xs md:text-sm">
                    <FileIcon size={16} className="mr-1 md:mr-2" />
                    <span className="hidden md:inline">Descargar Consolidado</span>
                    <span className="md:hidden">Consolidado</span>
                  </Button>
                )}
                <Button size="sm" onClick={handleCreateNew} className="w-full sm:w-auto text-xs md:text-sm">
                  <PlusIcon size={16} className="mr-1 md:mr-2" />
                  <span className="hidden md:inline">Crear Campaña</span>
                  <span className="md:hidden">Crear</span>
                </Button>
              </div>
            </div>

          {campaigns.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <CalendarCheckIcon size={48} className="mx-auto mb-4 opacity-50" />
                <p className="text-lg">No hay campañas creadas aún</p>
                <p className="text-sm mt-2">Crea tu primera campaña para comenzar</p>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
              {campaigns.map(campaign => {
                const status = getCampaignStatus(campaign)

                return (
                  <Card key={campaign.id}>
                    <CardHeader className="pb-2 pt-3 px-4 lg:px-5">
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                          <div className="flex-1 min-w-0 w-full">
                            <div className="flex items-start gap-2 mb-2 flex-wrap">
                              <CardTitle className="text-base md:text-lg line-clamp-2">{campaign.title}</CardTitle>
                              <Badge className={`${statusConfig[status].className} text-xs flex-shrink-0`}>
                                {statusConfig[status].label}
                              </Badge>
                              {!campaign.enabled && (
                                <Badge variant="outline" className="text-xs">Deshabilitada</Badge>
                              )}
                              {campaign.currentParticipants > 0 && (
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 flex-shrink-0"
                                        onClick={() => handleExportParticipants(campaign)}
                                        disabled={exportingCampaignId === campaign.id}
                                      >
                                      {exportingCampaignId === campaign.id ? (
                                        <CircleNotchIcon size={16} className="animate-spin" />
                                      ) : (
                                        <DownloadIcon size={16} />
                                      )}
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Descargar reporte de participantes</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            )}
                            </div>
                            <CardDescription className="text-sm line-clamp-2">{campaign.description}</CardDescription>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditCampaign(campaign)}
                              disabled={togglingCampaignId === campaign.id || cloningCampaignId === campaign.id}
                              className="flex-1 sm:flex-none text-xs h-8"
                            >
                              <PencilIcon size={14} className="mr-1" />
                              Editar
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCloneCampaign(campaign)}
                              disabled={cloningCampaignId === campaign.id || togglingCampaignId === campaign.id}
                              className="flex-1 sm:flex-none text-xs h-8"
                            >
                              {cloningCampaignId === campaign.id ? (
                                <>
                                  <CircleNotchIcon size={14} className="mr-1 animate-spin" />
                                  <span className="hidden sm:inline">Clonando...</span>
                                  <span className="sm:hidden">...</span>
                                </>
                              ) : (
                                <>
                                  <CopyIcon size={14} className="mr-1" />
                                  Clonar
                                </>
                              )}
                            </Button>
                            <Button
                              variant={campaign.enabled ? 'outline' : 'default'}
                              size="sm"
                              onClick={() => handleToggleEnabled(campaign)}
                              disabled={togglingCampaignId === campaign.id || cloningCampaignId === campaign.id}
                              className="flex-1 sm:flex-none text-xs h-8"
                            >
                              {togglingCampaignId === campaign.id ? (
                                <>
                                  <CircleNotchIcon size={14} className="mr-1 animate-spin" />
                                  <span className="hidden sm:inline">{campaign.enabled ? 'Deshabilitando...' : 'Habilitando...'}</span>
                                  <span className="sm:hidden">...</span>
                                </>
                              ) : (
                                <>
                                  <PowerIcon size={14} className="mr-1" />
                                  <span className="hidden sm:inline">{campaign.enabled ? 'Deshabilitar' : 'Habilitar'}</span>
                                  <span className="sm:hidden">{campaign.enabled ? 'Off' : 'On'}</span>
                                </>
                              )}
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteCampaign(campaign)}
                              disabled={togglingCampaignId === campaign.id || cloningCampaignId === campaign.id || deletingCampaignId === campaign.id}
                              className="flex-1 sm:flex-none text-xs h-8"
                            >
                              {deletingCampaignId === campaign.id ? (
                                <>
                                  <CircleNotchIcon size={14} className="mr-1 animate-spin" />
                                  <span className="hidden sm:inline">Eliminando...</span>
                                  <span className="sm:hidden">...</span>
                                </>
                              ) : (
                                <>
                                  <TrashIcon size={14} className="mr-1" />
                                  <span className="hidden lg:inline">Eliminar</span>
                                  <span className="lg:hidden"><TrashIcon size={14} /></span>
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-2 pb-3 px-4 lg:px-5">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-4 text-xs lg:text-sm">
                        <div>
                          <div className="text-muted-foreground">Participantes</div>
                          <div className="text-base md:text-lg font-semibold">
                            {campaign.currentParticipants} / {campaign.participantLimit}
                          </div>
                        </div>
                        <div>
                          <div className="text-muted-foreground truncate">Inicio</div>
                          <div className="font-medium text-xs md:text-sm">{formatDate(campaign.startDate)}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground truncate">Fin</div>
                          <div className="font-medium text-xs md:text-sm">{formatDate(campaign.endDate)}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Campos</div>
                          <div className="font-medium">{campaign.formFields.length}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
          </TabsContent>

          <TabsContent value="templates" className="flex flex-col gap-3 lg:gap-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <h3 className="text-base lg:text-lg font-semibold">Plantillas</h3>
              <Button size="sm" onClick={handleCreateNewTemplate} className="w-full sm:w-auto text-xs md:text-sm">
                <PlusIcon size={16} className="mr-1 md:mr-2" />
                <span className="hidden md:inline">Crear Plantilla</span>
                <span className="md:hidden">Crear</span>
              </Button>
            </div>

            {isLoadingTemplates ? (
              <div className="text-center py-12 text-muted-foreground">
                Cargando plantillas...
              </div>
            ) : templates.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <FileDashedIcon size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="text-lg">No hay plantillas creadas aún</p>
                  <p className="text-sm mt-2">Crea tu primera plantilla para reutilizar formularios</p>
                </CardContent>
              </Card>
            ) : (
              <div className="flex flex-col gap-3">
                {templates.map(template => (
                  <Card key={template.id}>
                    <CardHeader className="pb-2 pt-3 px-4 lg:px-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-base md:text-lg line-clamp-2">{template.name}</CardTitle>
                          <CardDescription className="text-sm line-clamp-2">{template.description}</CardDescription>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditTemplate(template)}
                            disabled={deletingTemplateId === template.id}
                            className="text-xs h-8"
                          >
                            <PencilIcon size={14} className="mr-1" />
                            Editar
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteTemplate(template)}
                            disabled={deletingTemplateId === template.id}
                            className="text-xs h-8"
                          >
                            {deletingTemplateId === template.id ? (
                              <>
                                <CircleNotchIcon size={14} className="mr-1 animate-spin" />
                                Eliminando...
                              </>
                            ) : (
                              <>
                                <TrashIcon size={14} className="mr-1" />
                                Eliminar
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-2 pb-3 px-4 lg:px-5">
                      <div className="text-xs lg:text-sm text-muted-foreground">
                        {template.fields.length} campo{template.fields.length !== 1 ? 's' : ''}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {template.fields.map(field => (
                          <Badge key={field.id} variant="outline" className="text-xs">
                            {field.label}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <CampaignFormDialog
        campaign={editingCampaign}
        open={showCampaignForm}
        onOpenChange={setShowCampaignForm}
        onSuccess={() => {
          setEditingCampaign(null)
        }}
      />

      <FormTemplateDialog
        template={editingTemplate}
        open={showTemplateForm}
        onOpenChange={setShowTemplateForm}
        onSuccess={() => {
          setEditingTemplate(null)
        }}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={(isOpen) => {
        // Bloquear cierre si hay una petición en curso
        if (!isOpen && deletingCampaignId === campaignToDelete?.id) return
        setDeleteDialogOpen(isOpen)
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar Campaña</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que deseas eliminar "{campaignToDelete?.title}"? Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingCampaignId === campaignToDelete?.id}>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDeleteCampaign}
              disabled={deletingCampaignId === campaignToDelete?.id}
            >
              {deletingCampaignId === campaignToDelete?.id ? (
                <>
                  <CircleNotchIcon size={16} className="mr-2 animate-spin" />
                  Eliminando...
                </>
              ) : (
                'Eliminar'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteTemplateDialogOpen} onOpenChange={(isOpen) => {
        // Bloquear cierre si hay una petición en curso
        if (!isOpen && deletingTemplateId === templateToDelete?.id) return
        setDeleteTemplateDialogOpen(isOpen)
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar Plantilla</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que deseas eliminar la plantilla "{templateToDelete?.name}"? Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingTemplateId === templateToDelete?.id}>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDeleteTemplate}
              disabled={deletingTemplateId === templateToDelete?.id}
            >
              {deletingTemplateId === templateToDelete?.id ? (
                <>
                  <CircleNotchIcon size={16} className="mr-2 animate-spin" />
                  Eliminando...
                </>
              ) : (
                'Eliminar'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={showConsolidatedDialog} onOpenChange={setShowConsolidatedDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Exportar Consolidado General</DialogTitle>
            <DialogDescription>
              Descarga un archivo CSV con todos los participantes de todas las campañas.
              Opcionalmente, puedes filtrar por fechas de vigencia de las campañas.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label htmlFor="modal-filterStartDate" className="text-sm font-medium">
                Fecha de Inicio (Desde)
              </label>
              <Input
                id="modal-filterStartDate"
                type="date"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
                placeholder="Fecha de inicio"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="modal-filterEndDate" className="text-sm font-medium">
                Fecha de Fin (Hasta)
              </label>
              <Input
                id="modal-filterEndDate"
                type="date"
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
                placeholder="Fecha de fin"
              />
            </div>
            <div className="pt-2 border-t">
              <p className="text-sm text-muted-foreground">
                {filterStartDate || filterEndDate
                  ? `Filtrando campañas ${filterStartDate ? `desde ${filterStartDate.split('-').reverse().join('/')}` : ''} ${filterEndDate ? `hasta ${filterEndDate.split('-').reverse().join('/')}` : ''}`
                  : 'Sin filtros - Se exportarán todas las campañas'}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConsolidatedDialog(false)}
              disabled={exportingConsolidated}
            >
              Cancelar
            </Button>
            <Button
              onClick={() => {
                handleExportConsolidated()
                setShowConsolidatedDialog(false)
              }}
              disabled={exportingConsolidated}
            >
              {exportingConsolidated ? (
                <>
                  <CircleNotchIcon size={20} className="mr-2 animate-spin" />
                  Exportando...
                </>
              ) : (
                <>
                  <DownloadIcon size={20} className="mr-2" />
                  Descargar
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
