import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { FormField } from '@/shared/types'
import { DotsSixVerticalIcon } from '@phosphor-icons/react'
import { Reorder, useDragControls } from 'framer-motion'
import { Trash2 } from 'lucide-react'

interface FormFieldsSectionProps {
  fields: FormField[]
  onRemoveField: (index: number) => void
  onReorder: (newOrder: FormField[]) => void
  disabled?: boolean
}

// cada fila de la lista de campos con su handle de drag
function DraggableFieldItem({
  field,
  index,
  onRemove,
  disabled,
}: {
  field: FormField
  index: number
  onRemove: (index: number) => void
  disabled: boolean
}) {
  const dragControls = useDragControls()

  return (
    <Reorder.Item
      value={field}
      dragListener={false}
      dragControls={dragControls}
      className="flex items-center justify-between p-3 border rounded-lg bg-card"
      whileDrag={{ scale: 1.02, boxShadow: '0 4px 16px rgba(0,0,0,0.12)', zIndex: 10 }}
      transition={{ duration: 0.15 }}
    >
      {/* drag handle */}
      <button
        type="button"
        className="cursor-grab active:cursor-grabbing touch-none p-1 mr-2 text-muted-foreground hover:text-foreground flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
        onPointerDown={(e) => { if (!disabled) dragControls.start(e) }}
        disabled={disabled}
        title="Arrastrar para reordenar"
      >
        <DotsSixVerticalIcon size={18} weight="bold" />
      </button>

      <div className="flex-1 space-y-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium truncate">{field.label}</span>
          {field.required && (
            <Badge variant="destructive" className="text-xs flex-shrink-0">
              Obligatorio
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="outline" className="text-xs">
            {field.type}
          </Badge>
          {field.options && field.options.length > 0 && (
            <span className="text-xs">
              {field.options.length} opción{field.options.length !== 1 ? 'es' : ''}
            </span>
          )}
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => onRemove(index)}
        disabled={disabled}
        className="text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </Reorder.Item>
  )
}

export function FormFieldsSection({
  fields,
  onRemoveField,
  onReorder,
  disabled = false,
}: FormFieldsSectionProps) {
  if (fields.length === 0) {
    return (
      <div className="text-center p-8 border-2 border-dashed rounded-lg">
        <p className="text-muted-foreground">
          No hay campos en el formulario. Agrega campos usando el formulario de abajo.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium">
        Campos del Formulario
        <span className="ml-2 text-xs font-normal text-muted-foreground">
          Arrastra para reordenar
        </span>
      </h4>
      <Reorder.Group
        axis="y"
        values={fields}
        onReorder={onReorder}
        className="space-y-2"
      >
        {fields.map((field, index) => (
          <DraggableFieldItem
            key={field.id}
            field={field}
            index={index}
            onRemove={onRemoveField}
            disabled={disabled}
          />
        ))}
      </Reorder.Group>
    </div>
  )
}
