import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { FormField } from '@/shared/types'
import { Plus } from 'lucide-react'

interface NewFieldBuilderProps {
  newField: Partial<FormField> & { optionsText?: string }
  onUpdate: (field: Partial<FormField> & { optionsText?: string }) => void
  onAdd: () => void
  disabled?: boolean
}

export function NewFieldBuilder({
  newField,
  onUpdate,
  onAdd,
  disabled = false,
}: NewFieldBuilderProps) {
  return (
    <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
      <h4 className="text-sm font-medium">Agregar Nuevo Campo</h4>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fieldLabel">Etiqueta del Campo</Label>
          <Input
            id="fieldLabel"
            value={newField.label || ''}
            onChange={(e) => onUpdate({ ...newField, label: e.target.value })}
            placeholder="ej: Nombre completo"
            disabled={disabled}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="fieldType">Tipo de Campo</Label>
          <Select
            value={newField.type || 'text'}
            onValueChange={(value) => onUpdate({ ...newField, type: value as FormField['type'] })}
            disabled={disabled}
          >
            <SelectTrigger id="fieldType">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="text">Texto</SelectItem>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="number">Número</SelectItem>
              <SelectItem value="date">Fecha</SelectItem>
              <SelectItem value="textarea">Área de texto</SelectItem>
              <SelectItem value="select">Selector</SelectItem>
              <SelectItem value="checkbox">Casilla de verificación</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {(newField.type === 'select') && (
        <div className="space-y-2">
          <Label htmlFor="fieldOptions">
            Opciones (separadas por comas)
          </Label>
          <Input
            id="fieldOptions"
            value={newField.optionsText || ''}
            onChange={(e) => onUpdate({
              ...newField,
              optionsText: e.target.value?.replace(/\s+/g, ' ').replace(/ ,/g, ',')
            })}
            placeholder="ej: Opción 1, Opción 2, Opción 3"
            disabled={disabled}
          />
        </div>
      )}

      {(newField.type === 'text' || newField.type === 'email' || newField.type === 'number' || newField.type === 'textarea') && (
        <div className="space-y-2">
          <Label htmlFor="fieldPlaceholder">
            Placeholder (opcional)
          </Label>
          <Input
            id="fieldPlaceholder"
            value={newField.placeholder || ''}
            onChange={(e) => onUpdate({ ...newField, placeholder: e.target.value })}
            placeholder="ej: Escribe tu respuesta aquí..."
            disabled={disabled}
          />
        </div>
      )}

      <div className="flex items-center gap-2">
        <Checkbox
          id="fieldRequired"
          checked={newField.required || false}
          onCheckedChange={(checked) => onUpdate({ 
            ...newField, 
            required: checked as boolean 
          })}
          disabled={disabled}
        />
        <Label htmlFor="fieldRequired" className="cursor-pointer">
          Campo obligatorio
        </Label>
      </div>

      <Button
        type="button"
        onClick={onAdd}
        disabled={disabled || !newField.label}
        className="w-full"
      >
        <Plus className="h-4 w-4 mr-2" />
        Agregar Campo
      </Button>
    </div>
  )
}
