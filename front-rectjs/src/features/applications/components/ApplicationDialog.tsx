import { useCreateApplication } from '@/features/applications/hooks/use-applications-api'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Textarea } from '@/shared/components/ui/textarea'
import { Campaign } from '@/shared/types'
import { FileTextIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { toast } from 'sonner'

interface ApplicationDialogProps {
  campaign: Campaign | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function ApplicationDialog({ campaign, open, onOpenChange, onSuccess }: ApplicationDialogProps) {
  const { user } = useAuth()
  const createApplication = useCreateApplication()
  const [formData, setFormData] = useState<Record<string, any>>({})

  if (!campaign) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) return

    // Solo validar si hay formFields
    if (campaign.formFields && campaign.formFields.length > 0) {
      for (const field of campaign.formFields) {
        if (field.required && !formData[field.id]) {
          toast.error(`${field.label} es requerido`)
          return
        }
      }
    }

    try {
      await createApplication.mutateAsync({
        campaignId: campaign.id,
        formData
      })
      
      setFormData({})
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      // Error handled by mutation
    }
  }

  const renderField = (field: any) => {
    const value = formData[field.id] || ''

    switch (field.type) {
      case 'text':
      case 'email':
      case 'number':
        return (
          <Input
            id={field.id}
            type={field.type}
            value={value}
            onChange={(e) => setFormData(prev => ({ ...prev, [field.id]: e.target.value }))}
            placeholder={field.placeholder}
            required={field.required}
          />
        )

      case 'textarea':
        return (
          <Textarea
            id={field.id}
            value={value}
            onChange={(e) => setFormData(prev => ({ ...prev, [field.id]: e.target.value }))}
            placeholder={field.placeholder}
            required={field.required}
            rows={4}
          />
        )

      case 'select':
        return (
          <Select
            value={value}
            onValueChange={(val) => setFormData(prev => ({ ...prev, [field.id]: val }))}
          >
            <SelectTrigger id={field.id}>
              <SelectValue placeholder="Selecciona una opción" />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option, i) => (
                <SelectItem key={option?.value + i} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )

      case 'checkbox':
        return (
          <div className="flex items-center gap-2">
            <Checkbox
              id={field.id}
              checked={value}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, [field.id]: checked }))}
            />
            <Label htmlFor={field.id} className="cursor-pointer">
              {field.placeholder || 'Marca esta casilla'}
            </Label>
          </div>
        )

      case 'date':
        return (
          <Input
            id={field.id}
            type="date"
            value={value}
            onChange={(e) => setFormData(prev => ({ ...prev, [field.id]: e.target.value }))}
            required={field.required}
          />
        )

      default:
        return null
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      // Bloquear cierre si hay una petición en curso
      if (!isOpen && createApplication.isPending) return
      onOpenChange(isOpen)
    }}>
      <DialogContent className="sm:max-w-2xl w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg md:text-xl">
            <FileTextIcon size={20} className="md:w-6 md:h-6" />
            Aplicar a {campaign.title}
          </DialogTitle>
          <DialogDescription className="text-sm">
            Completa el formulario para participar en esta campaña.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4">
          {campaign.formFields && campaign.formFields.length > 0 ? (
            campaign.formFields.map(field => (
              <div key={field.id} className="space-y-1.5 md:space-y-2">
                {field.type !== 'checkbox' && (
                  <Label htmlFor={field.id} className="text-sm">
                    {field.label}
                    {field.required && <span className="text-destructive ml-1">*</span>}
                  </Label>
                )}
                {renderField(field)}
              </div>
            ))
          ) : (
            <div className="text-center py-6 md:py-8 text-muted-foreground">
              <p className="text-base md:text-lg mb-2">Sin información adicional</p>
              <p className="text-xs md:text-sm">Haz clic en enviar para confirmar tu aplicación.</p>
            </div>
          )}

          <div className="pt-3 md:pt-4">
            <Button type="submit" className="w-full h-10 md:h-11 text-sm md:text-base" disabled={createApplication.isPending}>
              {createApplication.isPending ? 'Enviando...' : 'Enviar Aplicación'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
