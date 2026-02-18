import { useCampaignForm } from '@/features/campaigns/hooks/useCampaignForm'
import { FormTemplateDialog } from '@/features/form-templates/components/FormTemplateDialog/FormTemplateDialog'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Separator } from '@/shared/components/ui/separator'
import { Campaign } from '@/shared/types'
import { CalendarCheckIcon } from 'lucide-react'
import { BasicInfoSection } from './CampaignForm/BasicInfoSection'
import { FormFieldsSection } from './CampaignForm/FormFieldsSection'
import { NewFieldBuilder } from './CampaignForm/NewFieldBuilder'
import { TemplateSelector } from './CampaignForm/TemplateSelector'

interface CampaignFormDialogProps {
  campaign: Campaign | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function CampaignFormDialog({
  campaign,
  open,
  onOpenChange,
  onSuccess,
}: CampaignFormDialogProps) {
  const {
    formData,
    setFormData,
    newField,
    setNewField,
    templates,
    selectedTemplateId,
    loading,
    showNewTemplateDialog,
    setShowNewTemplateDialog,
    handleTemplateSelect,
    addFormField,
    removeFormField,
    reorderFormFields,
    handleSubmit,
  } = useCampaignForm({ campaign, open, onSuccess, onOpenChange })

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      // Bloquear cierre si hay una petición en curso
      if (!isOpen && loading) return
      onOpenChange(isOpen)
    }}>
      <DialogContent className="sm:max-w-3xl w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg md:text-xl">
            <CalendarCheckIcon className="h-5 w-5 md:h-6 md:w-6" />
            {campaign ? 'Editar Campaña' : 'Crear Nueva Campaña'}
          </DialogTitle>
          <DialogDescription className="text-sm">
            Configura los detalles de la campaña y el formulario.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          <BasicInfoSection formData={formData} onUpdate={setFormData} />

          <Separator />

          <div className="space-y-3 md:space-y-4">
            <div>
              <h3 className="font-semibold text-sm md:text-base">Formulario de la Campaña (Opcional)</h3>
              <p className="text-xs md:text-sm text-muted-foreground">
                Usa una plantilla, crea campos o déjalo vacío
              </p>
            </div>

            <TemplateSelector
              templates={templates}
              selectedTemplateId={selectedTemplateId}
              onSelectTemplate={handleTemplateSelect}
              onCreateTemplate={() => setShowNewTemplateDialog(true)}
              disabled={loading}
            />

            <FormFieldsSection
              fields={formData.formFields || []}
              onRemoveField={removeFormField}
              onReorder={reorderFormFields}
              disabled={loading}
            />

            <NewFieldBuilder
              newField={newField}
              onUpdate={setNewField}
              onAdd={addFormField}
              disabled={loading}
            />
          </div>

          <div className="pt-3 md:pt-4">
            <Button type="submit" className="w-full h-10 md:h-11 text-sm md:text-base" disabled={loading}>
              {loading
                ? 'Guardando...'
                : campaign
                ? 'Actualizar Campaña'
                : 'Crear Campaña'}
            </Button>
          </div>
        </form>
      </DialogContent>

      <FormTemplateDialog
        template={null}
        open={showNewTemplateDialog}
        onOpenChange={setShowNewTemplateDialog}
        onSuccess={() => {
          setShowNewTemplateDialog(false)
        }}
      />
    </Dialog>
  )
}
