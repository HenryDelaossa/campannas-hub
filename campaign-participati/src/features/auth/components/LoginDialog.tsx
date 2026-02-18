import { useAuth } from '@/features/auth/hooks/use-auth'
import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { SignInIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { toast } from 'sonner'

interface LoginDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSwitchToRegister?: () => void
}

export function LoginDialog({ open, onOpenChange, onSwitchToRegister }: LoginDialogProps) {
  const { login, passwordStatus } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    const success = await login(email, password)
    
    setLoading(false)
    
    if (success) {
      onOpenChange(false)
      setEmail('')
      setPassword('')
      
      // el dialog forzado lo abre el contexto; acá solo mostramos aviso si está por vencer
      setTimeout(() => {
        if (passwordStatus?.needsChange && !passwordStatus?.expired) {
          toast.warning(`Tu contraseña expira en ${passwordStatus.daysUntilExpiration} día${passwordStatus.daysUntilExpiration === 1 ? '' : 's'}`, {
            description: 'Cámbiala desde el botón "Cambiar clave" en el menú principal.',
            duration: 8000,
          })
        }
      }, 600)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      // Bloquear cierre si hay una petición en curso
      if (!isOpen && loading) return
      onOpenChange(isOpen)
    }}>
      <DialogContent className="sm:max-w-md w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg md:text-xl">
            <SignInIcon size={20} className="md:w-6 md:h-6" />
            Iniciar Sesión
          </DialogTitle>
          <DialogDescription className="text-sm">
            Ingresa tus credenciales para acceder a tu cuenta.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm">Correo Electrónico</Label>
            <Input
              id="email"
              type="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm">Contraseña</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="h-10"
            />
          </div>

          <div className="space-y-2 pt-2">
            <Button type="submit" className="w-full h-10 text-sm md:text-base" disabled={loading}>
              {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </Button>
            
            {onSwitchToRegister && (
              <Button
                type="button"
                variant="ghost"
                className="w-full h-10 text-sm"
                onClick={() => {
                  onOpenChange(false)
                  onSwitchToRegister()
                }}
              >
                ¿No tienes cuenta? Regístrate
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
