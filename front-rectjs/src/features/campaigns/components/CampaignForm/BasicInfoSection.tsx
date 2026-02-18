import { Checkbox } from '@/shared/components/ui/checkbox'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { Campaign } from '@/shared/types'
import { AlertCircle } from 'lucide-react'
import { useMemo } from 'react'

interface BasicInfoSectionProps {
  formData: Partial<Campaign>
  onUpdate: (data: Partial<Campaign>) => void
}

export function BasicInfoSection({ formData, onUpdate }: BasicInfoSectionProps) {
  // Validar si las fechas están en rango válido
  const isDateRangeValid = useMemo(() => {
    if (!formData.startDate || !formData.endDate) return false
    
    const now = Date.now()
    const start = formData.startDate
    const end = formData.endDate
    
    // Validar que start < end
    if (start >= end) return false
    
    // Validar que la fecha actual esté dentro del rango
    return now >= start && now <= end
  }, [formData.startDate, formData.endDate])

  // Manejar cambios en las fechas
  const handleDateChange = (field: 'startDate' | 'endDate', value: number) => {
    const updates: Partial<Campaign> = { 
      ...formData, 
      [field]: value 
    }
    
    // Si las fechas quedan fuera de rango, deshabilitar la campaña
    const now = Date.now()
    const start = field === 'startDate' ? value : formData.startDate || 0
    const end = field === 'endDate' ? value : formData.endDate || 0
    
    if (start >= end || now < start || now > end) {
      updates.enabled = false
    }
    
    onUpdate(updates)
  }

  const dateError = useMemo(() => {
    if (!formData.startDate || !formData.endDate) return null
    
    if (formData.startDate >= formData.endDate) {
      return 'La fecha de inicio debe ser menor a la fecha de fin'
    }
    
    const now = Date.now()
    if (now < formData.startDate || now > formData.endDate) {
      return 'La fecha actual debe estar dentro del rango para habilitar la campaña'
    }
    
    return null
  }, [formData.startDate, formData.endDate])

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Título de la Campaña</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => onUpdate({ ...formData, title: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descripción</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => onUpdate({ ...formData, description: e.target.value })}
          rows={3}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Categoría</Label>
        <Input
          id="category"
          value={formData.category || ''}
          onChange={(e) => onUpdate({ ...formData, category: e.target.value })}
          placeholder="Ej: Tecnología, Educación, Salud"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startDate">Fecha de Inicio</Label>
          <Input
            id="startDate"
            type="date"
            value={new Date(formData.startDate || Date.now()).toISOString().split('T')[0]}
            onChange={(e) => handleDateChange('startDate', new Date(e.target.value).getTime())}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="endDate">Fecha de Fin</Label>
          <Input
            id="endDate"
            type="date"
            value={new Date(formData.endDate || Date.now()).toISOString().split('T')[0]}
            onChange={(e) => handleDateChange('endDate', new Date(e.target.value).getTime())}
            required
          />
        </div>
      </div>

      {dateError && (
        <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-950/20 p-3 rounded-md">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{dateError}</span>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="participantLimit">Límite de Participantes</Label>
        <Input
          id="participantLimit"
          type="number"
          min="1"
          value={formData.participantLimit}
          onChange={(e) => onUpdate({ 
            ...formData, 
            participantLimit: parseInt(e.target.value) 
          })}
          required
        />
      </div>

      <div className="flex items-center gap-2">
        <Checkbox
          id="enabled"
          checked={formData.enabled && isDateRangeValid}
          onCheckedChange={(checked) => {
            if (isDateRangeValid) {
              onUpdate({ 
                ...formData, 
                enabled: checked as boolean 
              })
            }
          }}
          disabled={!isDateRangeValid}
        />
        <Label 
          htmlFor="enabled" 
          className={`cursor-pointer ${!isDateRangeValid ? 'text-muted-foreground' : ''}`}
        >
          Campaña habilitada (visible para usuarios)
          {!isDateRangeValid && ' - Requiere fechas válidas'}
        </Label>
      </div>
    </div>
  )
}
