import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { Application, FormField } from "@/shared/types";
import { CircleNotchIcon, FloppyDiskIcon, XIcon } from "@phosphor-icons/react";
import { useState } from "react";

interface EditApplicationDialogProps {
  application: Application;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (formData: Record<string, any>) => void;
  isLoading?: boolean;
}

export function EditApplicationDialog({
  application,
  open,
  onOpenChange,
  onSave,
  isLoading,
}: EditApplicationDialogProps) {
  const [formData, setFormData] = useState<Record<string, any>>(
    application.formData || {}
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const renderField = (field: FormField) => {
    const value = formData[field.id] || "";

    switch (field.type) {
      case "text":
      case "email":
      case "number":
        return (
          <Input
            id={field.id}
            type={field.type}
            value={value}
            onChange={(e) =>
              setFormData({ ...formData, [field.id]: e.target.value })
            }
            placeholder={field.placeholder}
            required={field.required}
          />
        );

      case "textarea":
        return (
          <Textarea
            id={field.id}
            value={value}
            onChange={(e) =>
              setFormData({ ...formData, [field.id]: e.target.value })
            }
            placeholder={field.placeholder}
            required={field.required}
            rows={4}
          />
        );

      case "select":
        return (
          <Select
            value={value}
            onValueChange={(val) =>
              setFormData({ ...formData, [field.id]: val })
            }
            required={field.required}
          >
            <SelectTrigger id={field.id}>
              <SelectValue placeholder={field.placeholder || "Selecciona..."} />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case "checkbox":
        return (
          <div className="flex items-center space-x-2">
            <input
              id={field.id}
              type="checkbox"
              checked={!!value}
              onChange={(e) =>
                setFormData({ ...formData, [field.id]: e.target.checked })
              }
              className="w-4 h-4 rounded border-input"
            />
            <label htmlFor={field.id} className="text-sm text-muted-foreground">
              {field.label}
            </label>
          </div>
        );

      default:
        return null;
    }
  };

  if (!application.campaign) return null;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      // Bloquear cierre si hay una petición en curso
      if (!isOpen && isLoading) return
      onOpenChange(isOpen)
    }}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Aplicación</DialogTitle>
          <DialogDescription>
            Actualiza tus respuestas para la campaña "{application.campaign.title}"
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          {application.campaign.formFields.map((field) => (
            <div key={field.id} className="space-y-2">
              {field.type !== "checkbox" && (
                <Label htmlFor={field.id}>
                  {field.label}
                  {field.required && <span className="text-destructive ml-1">*</span>}
                </Label>
              )}
              {renderField(field)}
            </div>
          ))}

          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              <XIcon size={18} className="mr-2" />
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <CircleNotchIcon size={16} className="mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <FloppyDiskIcon size={16} className="mr-2" />
                  Guardar Cambios
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
