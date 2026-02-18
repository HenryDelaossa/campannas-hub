import { useCreateFormTemplate, useUpdateFormTemplate } from '@/features/form-templates/hooks/use-form-templates-api'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Separator } from '@/shared/components/ui/separator'
import { Textarea } from '@/shared/components/ui/textarea'
import { FormField, FormFieldType, FormTemplate } from '@/shared/types'
import { FileDashedIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

interface FormTemplateDialogProps {
  template: FormTemplate | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function FormTemplateDialog({ template, open, onOpenChange, onSuccess }: FormTemplateDialogProps) {
  const createTemplate = useCreateFormTemplate()
  const updateTemplate = useUpdateFormTemplate()
  const [loading, setLoading] = useState(false)
  const [optionsText, setOptionsText] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    fields: [] as FormField[]
  })

  const [newField, setNewField] = useState<Partial<FormField>>({
    label: '',
    type: 'text',
    required: false,
    options: [],
    placeholder: ''
  })

  useEffect(() => {
    if (template) {
      setFormData({
        name: template.name,
        description: template.description,
        fields: [...template.fields]
      })
    } else {
      setFormData({
        name: '',
        description: '',
        fields: []
      })
    }
  }, [template, open])

  const addFormField = () => {
    if (!newField.label) {
      toast.error('La etiqueta del campo es requerida')
      return
    }

    // Convertir el texto de opciones en array de opciones
    const options = newField.type === 'select' && optionsText
      ? optionsText.split(',').map(o => {
          const trimmed = o.trim();
          return { label: trimmed, value: trimmed };
        }).filter(o => o.label !== '')
      : undefined;

    const field: FormField = {
      id: `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      label: newField.label,
      type: newField.type as FormFieldType,
      required: newField.required || false,
      options,
      placeholder: newField.placeholder
    }

    setFormData(prev => ({
      ...prev,
      fields: [...prev.fields, field]
    }))

    setNewField({
      label: '',
      type: 'text',
      required: false,
      options: [],
      placeholder: ''
    })
    setOptionsText('')
  }

  const removeFormField = (fieldId: string) => {
    setFormData(prev => ({
      ...prev,
      fields: prev.fields.filter(f => f.id !== fieldId)
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name) {
      toast.error('El nombre de la plantilla es requerido')
      return
    }

    if (formData.fields.length === 0) {
      toast.error('Agrega al menos un campo a la plantilla')
      return
    }

    setLoading(true)

    try {
      if (template) {
        await updateTemplate.mutateAsync({
          id: template.id,
          data: formData
        })
      } else {
        await createTemplate.mutateAsync(formData)
      }
      
      setLoading(false)
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      // Bloquear cierre si hay una petición en curso
      if (!isOpen && loading) return
      onOpenChange(isOpen)
    }}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileDashedIcon size={24} />
            {template ? 'Editar Plantilla de Formulario' : 'Crear Nueva Plantilla'}
          </DialogTitle>
          <DialogDescription>
            Las plantillas te permiten reutilizar formularios en múltiples campañas.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre de la Plantilla</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="ej., Formulario de Voluntariado Estándar"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe el propósito de esta plantilla"
                rows={2}
              />
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold">Campos del Formulario</h3>
              <p className="text-sm text-muted-foreground">
                Define los campos que incluirá esta plantilla
              </p>
            </div>

            {formData.fields.length > 0 && (
              <div className="space-y-2">
                {formData.fields.map((field) => (
                  <div key={field.id} className="flex items-center gap-2 p-3 border rounded-md">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{field.label}</span>
                        <Badge variant="outline">{field.type}</Badge>
                        {field.required && <Badge variant="secondary">Requerido</Badge>}
                      </div>
                      {field.placeholder && (
                        <p className="text-sm text-muted-foreground mt-1">{field.placeholder}</p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFormField(field.id)}
                    >
                      <TrashIcon size={16} />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="border rounded-lg p-4 space-y-4 bg-muted/30">
              <h4 className="font-medium text-sm">Agregar Nuevo Campo</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fieldLabel">Etiqueta del Campo</Label>
                  <Input
                    id="fieldLabel"
                    value={newField.label}
                    onChange={(e) => setNewField(prev => ({ ...prev, label: e.target.value }))}
                    placeholder="ej., ¿Qué te motiva?"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fieldType">Tipo de Campo</Label>
                  <Select
                    value={newField.type}
                    onValueChange={(value) => {
                      setNewField(prev => ({ ...prev, type: value as FormFieldType }))
                      // Resetear opciones si cambia de tipo
                      if (value !== 'select') {
                        setOptionsText('')
                      }
                    }}
                  >
                    <SelectTrigger id="fieldType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Texto</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="number">Número</SelectItem>
                      <SelectItem value="textarea">Texto Largo</SelectItem>
                      <SelectItem value="select">Lista Desplegable</SelectItem>
                      <SelectItem value="checkbox">Casilla</SelectItem>
                      <SelectItem value="date">Fecha</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fieldPlaceholder">Texto de Ayuda</Label>
                <Input
                  id="fieldPlaceholder"
                  value={newField.placeholder}
                  onChange={(e) => setNewField(prev => ({ ...prev, placeholder: e.target.value }))}
                  placeholder="Pista opcional para usuarios"
                />
              </div>

              {newField.type === 'select' && (
                <div className="space-y-2">
                  <Label htmlFor="fieldOptions">Opciones (separadas por comas)</Label>
                  <Input
                    id="fieldOptions"
                    value={optionsText}
                    onChange={(e) => {
                      const cleaned = e.target.value
                        .replace(/\s+,/g, ',')      
                        .replace(/\s{2,}/g, ' ')    
                      setOptionsText(cleaned)
                    }}
                    placeholder="Opción 1, Opción 2, Opción 3"
                  />
                </div>
              )}

              <div className="flex items-center gap-2">
                <Checkbox
                  id="fieldRequired"
                  checked={newField.required}
                  onCheckedChange={(checked) => setNewField(prev => ({ 
                    ...prev, 
                    required: checked as boolean 
                  }))}
                />
                <Label htmlFor="fieldRequired" className="cursor-pointer">
                  Campo requerido
                </Label>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addFormField}
                className="w-full"
              >
                <PlusIcon size={16} className="mr-2" />
                Agregar Campo
              </Button>
            </div>
          </div>

          <div className="pt-4">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Guardando...' : template ? 'Actualizar Plantilla' : 'Crear Plantilla'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
