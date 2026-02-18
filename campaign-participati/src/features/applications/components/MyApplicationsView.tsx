import { EditApplicationDialog } from '@/features/applications/components/EditApplicationDialog'
import { useDeleteApplication, useMyApplications, useUpdateApplication } from '@/features/applications/hooks/use-applications-api'
import { useAuth } from '@/features/auth/hooks/use-auth'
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
import { formatDate, getCampaignStatus } from '@/shared/lib/auth/auth'
import { Application } from '@/shared/types'
import { ArrowClockwiseIcon, CalendarCheckIcon, CircleNotchIcon, FileTextIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'

export function MyApplicationsView() {
  const { user } = useAuth()
  const { data: applicationsData, isLoading, refetch } = useMyApplications(!!user)
  const updateApplication = useUpdateApplication()
  const deleteApplication = useDeleteApplication()

  const [editingApp, setEditingApp] = useState<Application | null>(null)
  const [deletingApp, setDeletingApp] = useState<Application | null>(null)
  const [processingEditId, setProcessingEditId] = useState<string | null>(null)
  const [processingDeleteId, setProcessingDeleteId] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const myApplications = useMemo(() => {
    if (!applicationsData?.applications) return []

    return applicationsData.applications
      .filter(app => app.campaign)
      .sort((a, b) => b.appliedAt - a.appliedAt)
  }, [applicationsData])

  const handleEdit = (app: Application) => {
    setEditingApp(app)
  }

  const handleSaveEdit = async (formData: Record<string, any>) => {
    if (!editingApp) return

    setProcessingEditId(editingApp.id)
    try {
      await updateApplication.mutateAsync({
        id: editingApp.id,
        data: { formData },
      })
      setEditingApp(null)
    } catch (error) {
      // Error handled by mutation
    } finally {
      setProcessingEditId(null)
    }
  }

  const handleDelete = (app: Application) => {
    setDeletingApp(app)
  }

  const confirmDelete = async () => {
    if (!deletingApp) return

    setProcessingDeleteId(deletingApp.id)
    try {
      await deleteApplication.mutateAsync(deletingApp.id)
      setDeletingApp(null)
    } catch (error) {
      // Error handled by mutation
    } finally {
      setProcessingDeleteId(null)
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
    } finally {
      setIsRefreshing(false)
    }
  }

  const canEdit = (app: Application) => {
    if (!app.campaign) return false
    const now = Date.now()
    return now <= app.campaign.endDate
  }

  const hasFormData = (app: Application) => {
    return app.formData && Object.keys(app.formData).length > 0
  }

  // Detectar si hay campos nuevos o modificados que el usuario debe responder
  const hasUnansweredOrModifiedFields = (app: Application) => {
    const { campaign, formData } = app
    if (!campaign || !campaign.formFields || campaign.formFields.length === 0) {
      return false
    }
    
    // Obtener los field IDs que el usuario respondió
    const answeredFieldIds = new Set(formData ? Object.keys(formData) : [])

    // Verificar si hay campos requeridos en la campaña que el usuario no ha respondido
    for (const field of campaign.formFields) {
      if (field.required && !answeredFieldIds.has(field.id)) {
        return true 
      }
    }

    return false
  }

  if (isLoading) {
    return (
      <div className="w-full px-4 md:px-6 lg:px-8 2xl:px-16 py-4 lg:py-5">
        <div className="text-center py-12 text-muted-foreground">
          Cargando aplicaciones...
        </div>
      </div>
    )
  }

  if (myApplications.length === 0) {
    return (
      <div className="w-full px-4 md:px-6 lg:px-8 2xl:px-16 py-4 lg:py-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg lg:text-xl 2xl:text-2xl font-semibold tracking-tight">Mis Aplicaciones</h2>
            <p className="text-xs lg:text-sm text-muted-foreground mt-0.5">
              Visualiza todas las campañas a las que has aplicado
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

        <Card className="mt-4">
          <CardContent className="py-8 md:py-12 text-center text-muted-foreground">
            <FileTextIcon size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-base md:text-lg">Aún no has aplicado a ninguna campaña</p>
            <p className="text-xs md:text-sm mt-2">Explora las campañas disponibles para comenzar</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="w-full px-4 md:px-6 lg:px-8 2xl:px-16 py-4 lg:py-5 2xl:py-8 flex flex-col gap-3 lg:gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg lg:text-xl 2xl:text-2xl font-semibold tracking-tight">Mis Aplicaciones</h2>
          <p className="text-xs lg:text-sm text-muted-foreground mt-0.5">
            {myApplications.length} aplicación{myApplications.length !== 1 ? 'es' : ''} en total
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

      <div className="flex flex-col gap-3">
        {myApplications.map((app) => {
          const { campaign } = app
          if (!campaign) return null
          
          const status = getCampaignStatus(campaign)
          
          const statusConfig = {
            active: { label: 'Activa', className: 'bg-accent text-accent-foreground' },
            full: { label: 'Llena', className: 'bg-secondary text-secondary-foreground' },
            expired: { label: 'Expirada', className: 'bg-muted text-muted-foreground' },
            upcoming: { label: 'Próxima', className: 'bg-primary text-primary-foreground' }
          }

          return (
            <Card key={app.id}>
              <CardHeader className="pb-2 pt-3 px-4 lg:px-5">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg md:text-xl line-clamp-2">{campaign.title}</CardTitle>
                    <CardDescription className="mt-1 md:mt-2 text-sm line-clamp-2">
                      {campaign.description}
                    </CardDescription>
                  </div>
                  <div className="flex flex-row sm:flex-col gap-2 items-start flex-wrap">
                    <Badge className={`${statusConfig[status].className} text-xs flex-shrink-0`}>
                      {statusConfig[status].label}
                    </Badge>
                    {hasUnansweredOrModifiedFields(app) && canEdit(app) && (
                      <Badge variant="destructive" className="text-xs flex-shrink-0">
                        Actualización requerida
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex flex-col gap-2 pb-3 px-4 lg:px-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 text-xs md:text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <CalendarCheckIcon size={16} className="flex-shrink-0" />
                    <span className="truncate">Aplicado el {formatDate(app.appliedAt)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <FileTextIcon size={16} className="flex-shrink-0" />
                    <span className="truncate">Termina el {formatDate(campaign.endDate)}</span>
                  </div>
                </div>
                
                {hasUnansweredOrModifiedFields(app) && canEdit(app) && (
                  <div className="pt-3 md:pt-4 border-t">
                    <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 md:p-4">
                      <p className="text-xs md:text-sm font-medium text-destructive">
                        ⚠️ Esta campaña ha agregado preguntas obligatorias.
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Edita tu aplicación para responder las nuevas preguntas.
                      </p>
                    </div>
                  </div>
                )}

                {hasFormData(app) && (
                  <div className="pt-3 md:pt-4 border-t">
                    <h4 className="font-medium text-sm md:text-base mb-2 md:mb-3">Tus Respuestas</h4>
                    <div className="flex flex-col gap-1.5">
                      {/* respetar el orden de campos de la campaña */}
                      {campaign.formFields
                        .filter(field => app.formData[field.id] !== undefined)
                        .map((field) => {
                          const value = app.formData[field.id]
                          return (
                            <div key={field.id} className="grid grid-cols-1 sm:grid-cols-3 gap-1 md:gap-2">
                              <div className="font-medium text-xs md:text-sm truncate">{field.label}:</div>
                              <div className="text-xs md:text-sm sm:col-span-2 text-muted-foreground break-words">
                                {typeof value === 'boolean' ? (value ? 'Sí' : 'No') : String(value)}
                              </div>
                            </div>
                          )
                        })}
                    </div>
                </div>
                )}
                <div className="pt-3 md:pt-4 border-t flex flex-col sm:flex-row gap-2 sm:gap-3 sm:justify-end">

                  {(hasFormData(app) || hasUnansweredOrModifiedFields(app)) && <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(app)}
                    disabled={!canEdit(app) || processingEditId === app.id || processingDeleteId === app.id}
                    className="flex-1 sm:flex-none text-xs md:text-sm h-9"
                  >
                    {processingEditId === app.id ? (
                      <>
                        <CircleNotchIcon size={16} className="mr-1 md:mr-2 animate-spin" />
                        Editando...
                      </>
                    ) : (
                      <>
                        <PencilSimpleIcon size={16} className="mr-1 md:mr-2" />
                        {canEdit(app) ? 'Editar' : 'Finalizada'}
                      </>
                    )}
                  </Button>}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(app)}
                    disabled={processingEditId === app.id || processingDeleteId === app.id}
                    className="text-destructive hover:text-destructive flex-1 sm:flex-none text-xs md:text-sm h-9"
                  >
                    {processingDeleteId === app.id ? (
                      <>
                        <CircleNotchIcon size={16} className="mr-1 md:mr-2 animate-spin" />
                        Anulando...
                      </>
                    ) : (
                      <>
                        <TrashIcon size={16} className="mr-1 md:mr-2" />
                        <span className="hidden sm:inline">Anular Aplicación</span>
                        <span className="sm:hidden">Anular</span>
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Edit Dialog */}
      {editingApp && (
        <EditApplicationDialog
          application={editingApp}
          open={!!editingApp}
          onOpenChange={(open) => !open && setEditingApp(null)}
          onSave={handleSaveEdit}
          isLoading={updateApplication.isPending}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingApp} onOpenChange={(open) => {
        // Prevenir cierre durante procesamiento
        if (!open && processingDeleteId === deletingApp?.id) return
        if (!open) setDeletingApp(null)
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar aplicación?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará tu aplicación a la campaña "{deletingApp?.campaign?.title}" y el cupo quedará disponible nuevamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={processingDeleteId === deletingApp?.id}>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              disabled={processingDeleteId === deletingApp?.id}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {processingDeleteId === deletingApp?.id ? (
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
    </div>
  )
}
