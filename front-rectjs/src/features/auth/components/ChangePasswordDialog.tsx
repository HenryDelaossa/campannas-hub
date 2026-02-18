import { useChangePassword } from '@/features/auth/hooks/use-auth-api'
import { Button } from '@/shared/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { PasswordStatus } from '@/shared/types'
import { CheckCircleIcon, EyeIcon, EyeSlashIcon, LockKeyIcon, WarningCircleIcon, XCircleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { toast } from 'sonner'

interface ChangePasswordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** When true, dialog cannot be dismissed (password is expired) */
  forced?: boolean
  onSuccess?: (newPasswordStatus: PasswordStatus) => void
}

interface PasswordRequirement {
  label: string
  test: (value: string) => boolean
}

const PASSWORD_REQUIREMENTS: PasswordRequirement[] = [
  { label: 'Mínimo 8 caracteres', test: (v) => v.length >= 8 },
  { label: 'Al menos una letra mayúscula', test: (v) => /[A-Z]/.test(v) },
  { label: 'Al menos un número', test: (v) => /[0-9]/.test(v) },
  {
    label: 'Al menos un carácter especial (!@#$%...)',
    test: (v) => /[!@#$%^&*()\-_=+{}|;:'",./<>?`~]/.test(v),
  },
]

export function ChangePasswordDialog({
  open,
  onOpenChange,
  forced = false,
  onSuccess,
}: ChangePasswordDialogProps) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const changePasswordMutation = useChangePassword()

  const requirementsMet = PASSWORD_REQUIREMENTS.map((req) => ({
    ...req,
    met: req.test(newPassword),
  }))
  const allRequirementsMet = requirementsMet.every((r) => r.met)
  const passwordsMatch = newPassword === confirmPassword && confirmPassword.length > 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!allRequirementsMet) {
      toast.error('La contraseña no cumple los requisitos')
      return
    }

    if (!passwordsMatch) {
      toast.error('Las contraseñas no coinciden')
      return
    }

    try {
      const result = await changePasswordMutation.mutateAsync({ currentPassword, newPassword })
      toast.success('Contraseña actualizada correctamente')
      resetForm()
      onSuccess?.(result.passwordStatus)
      if (!forced) onOpenChange(false)
    } catch {
      // Error already handled by mutation
    }
  }

  const resetForm = () => {
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
  }

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen && forced) return // block close when forced
    if (!isOpen && changePasswordMutation.isPending) return
    if (!isOpen) resetForm()
    onOpenChange(isOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-md w-[95vw] max-h-[90vh] overflow-y-auto"
        onInteractOutside={(e) => { if (forced) e.preventDefault() }}
        onEscapeKeyDown={(e) => { if (forced) e.preventDefault() }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <LockKeyIcon size={20} weight="fill" />
            {forced ? 'Contraseña expirada' : 'Cambiar Contraseña'}
          </DialogTitle>
          <DialogDescription className="text-sm">
            {forced
              ? 'Tu contraseña ha expirado. Debes establecer una nueva contraseña para continuar.'
              : 'Establece una nueva contraseña segura para tu cuenta.'}
          </DialogDescription>
        </DialogHeader>

        {forced && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-sm text-destructive">
            <WarningCircleIcon size={18} weight="fill" className="flex-shrink-0 mt-0.5" />
            <span>Por seguridad, debes cambiar tu contraseña antes de continuar.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Current Password */}
          <div className="space-y-1.5">
            <Label htmlFor="currentPassword" className="text-sm">Contraseña actual</Label>
            <div className="relative">
              <Input
                id="currentPassword"
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Tu contraseña actual"
                required
                className="h-10 pr-10"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showCurrent ? <EyeSlashIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div className="space-y-1.5">
            <Label htmlFor="newPassword" className="text-sm">Nueva contraseña</Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nueva contraseña"
                required
                className="h-10 pr-10"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showNew ? <EyeSlashIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </div>

            {/* Requirements checklist */}
            {newPassword.length > 0 && (
              <ul className="space-y-1 mt-2">
                {requirementsMet.map((req) => (
                  <li key={req.label} className={`flex items-center gap-1.5 text-xs ${req.met ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`}>
                    {req.met
                      ? <CheckCircleIcon size={14} weight="fill" />
                      : <XCircleIcon size={14} />}
                    {req.label}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword" className="text-sm">Confirmar nueva contraseña</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repite la nueva contraseña"
                required
                className={`h-10 pr-10 ${confirmPassword.length > 0 ? (passwordsMatch ? 'border-green-500' : 'border-destructive') : ''}`}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showConfirm ? <EyeSlashIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </div>
            {confirmPassword.length > 0 && !passwordsMatch && (
              <p className="text-xs text-destructive flex items-center gap-1">
                <XCircleIcon size={13} />
                Las contraseñas no coinciden
              </p>
            )}
          </div>

          <div className="flex gap-2 pt-1">
            {!forced && (
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => handleOpenChange(false)}
                disabled={changePasswordMutation.isPending}
              >
                Cancelar
              </Button>
            )}
            <Button
              type="submit"
              className="flex-1"
              disabled={
                changePasswordMutation.isPending ||
                !allRequirementsMet ||
                !passwordsMatch ||
                !currentPassword
              }
            >
              {changePasswordMutation.isPending ? 'Actualizando...' : 'Actualizar contraseña'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
