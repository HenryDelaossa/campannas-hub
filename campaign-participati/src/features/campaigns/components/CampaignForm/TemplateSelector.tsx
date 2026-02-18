import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/shared/components/ui/select'
import { FormTemplate } from '@/shared/types'
import { Plus } from 'lucide-react'

interface TemplateSelectorProps {
  templates: FormTemplate[]
  selectedTemplateId: string | null
  onSelectTemplate: (templateId: string | null) => void
  onCreateTemplate: () => void
  disabled?: boolean
}

export function TemplateSelector({
  templates,
  selectedTemplateId,
  onSelectTemplate,
  onCreateTemplate,
  disabled = false,
}: TemplateSelectorProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="template">Plantilla de Formulario (Opcional)</Label>
      <div className="flex gap-2">
        <Select
          value={selectedTemplateId || 'none'}
          onValueChange={(value) => onSelectTemplate(value === 'none' ? null : value)}
          disabled={disabled}
        >
          <SelectTrigger id="template" className="flex-1">
            <SelectValue placeholder="Sin plantilla" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Sin plantilla</SelectItem>
            {templates.map((template) => (
              <SelectItem key={template.id} value={template.id!}>
                {template.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onCreateTemplate}
          disabled={disabled}
          title="Crear nueva plantilla"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {selectedTemplateId && (
        <p className="text-sm text-muted-foreground">
          Los campos del formulario se cargarán desde la plantilla seleccionada
        </p>
      )}
    </div>
  )
}
