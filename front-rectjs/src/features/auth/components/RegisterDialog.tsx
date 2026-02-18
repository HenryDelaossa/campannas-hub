import { useAuth } from '@/features/auth/hooks/use-auth'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { validateEmail, validatePhone } from '@/shared/lib/auth/auth'
import { COUNTRIES, DOCUMENT_TYPE_LABELS } from '@/shared/lib/constants'
import { DocumentType } from '@/shared/types'
import { UserPlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { toast } from 'sonner'

interface RegisterDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSwitchToLogin?: () => void
}

export function RegisterDialog({ open, onOpenChange, onSwitchToLogin }: RegisterDialogProps) {
  const { register } = useAuth()
  const [loading, setLoading] = useState(false)
  const [termsAccepted, setTermsAccepted] = useState(false)
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    phoneCountryCode: '+1',
    address: '',
    addressCountry: 'US',
    documentType: 'passport' as DocumentType,
    documentNumber: '',
    birthCountry: 'US'
  })

  const selectedCountry = COUNTRIES.find(c => c.code === formData.birthCountry)
  const phoneCountry = COUNTRIES.find(c => c.code === formData.addressCountry)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!termsAccepted) {
      toast.error('Debes aceptar los términos y condiciones')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Las contraseñas no coinciden')
      return
    }

    if (formData.password.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres')
      return
    }

    if (!validateEmail(formData.email)) {
      toast.error('Formato de correo inválido')
      return
    }

    if (!validatePhone(formData.phone)) {
      toast.error('Número de teléfono inválido')
      return
    }

    setLoading(true)
    
    const success = await register({
      email: formData.email,
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phone,
      phoneCountryCode: formData.phoneCountryCode,
      address: formData.address,
      addressCountry: formData.addressCountry,
      documentType: formData.documentType,
      documentNumber: formData.documentNumber,
      birthCountry: formData.birthCountry,
      termsAcceptedAt: Date.now(),
      passwordCreatedAt: Date.now()
    }, formData.password)
    
    setLoading(false)
    
    if (success) {
      onOpenChange(false)
      setFormData({
        email: '',
        password: '',
        confirmPassword: '',
        firstName: '',
        lastName: '',
        phone: '',
        phoneCountryCode: '+1',
        address: '',
        addressCountry: 'US',
        documentType: 'passport',
        documentNumber: '',
        birthCountry: 'US'
      })
      setTermsAccepted(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      // Bloquear cierre si hay una petición en curso
      if (!isOpen && loading) return
      onOpenChange(isOpen)
    }}>
      <DialogContent className="sm:max-w-2xl w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg md:text-xl">
            <UserPlusIcon size={20} className="md:w-6 md:h-6" />
            Crea tu Cuenta
          </DialogTitle>
          <DialogDescription className="text-sm">
            Regístrate para participar. Todos los campos son requeridos.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          <div className="space-y-3 md:space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
              <div className="space-y-1.5 md:space-y-2">
                <Label htmlFor="firstName" className="text-sm">Nombre</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                  required
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5 md:space-y-2">
                <Label htmlFor="lastName" className="text-sm">Apellido</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                  required
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="email" className="text-sm">Correo Electrónico</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                required
                className="h-10"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
              <div className="space-y-1.5 md:space-y-2">
                <Label htmlFor="password" className="text-sm">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  required
                  minLength={8}
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5 md:space-y-2">
                <Label htmlFor="confirmPassword" className="text-sm">Confirmar</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  required
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="addressCountry" className="text-sm">País de Residencia</Label>
              <Select
                value={formData.addressCountry}
                onValueChange={(value) => setFormData(prev => ({ 
                  ...prev, 
                  addressCountry: value,
                  phoneCountryCode: COUNTRIES.find(c => c.code === value)?.phoneCode || '+1'
                }))}
              >
                <SelectTrigger id="addressCountry">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map(country => (
                    <SelectItem key={country.code} value={country.code}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="address" className="text-sm">Dirección</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Dirección residencial completa"
                required
                className="h-10"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
              <div className="space-y-1.5 md:space-y-2">
                <Label htmlFor="phoneCountryCode" className="text-sm">Código Teléfono</Label>
                <Select
                  value={formData.phoneCountryCode}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, phoneCountryCode: value }))}
                >
                  <SelectTrigger id="phoneCountryCode">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map(country => (
                      <SelectItem key={country.code} value={country.phoneCode}>
                        {country.phoneCode} ({country.name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 md:space-y-2">
                <Label htmlFor="phone" className="text-sm">Número de Teléfono</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="1234567890"
                  required
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="birthCountry" className="text-sm">País de Nacimiento</Label>
              <Select
                value={formData.birthCountry}
                onValueChange={(value) => {
                  const country = COUNTRIES.find(c => c.code === value)
                  setFormData(prev => ({ 
                    ...prev, 
                    birthCountry: value,
                    documentType: country?.documentTypes[0] || 'passport'
                  }))
                }}
              >
                <SelectTrigger id="birthCountry">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map(country => (
                    <SelectItem key={country.code} value={country.code}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
              <div className="space-y-1.5 md:space-y-2">
                <Label htmlFor="documentType" className="text-sm">Tipo Documento</Label>
                <Select
                  value={formData.documentType}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, documentType: value as DocumentType }))}
                >
                  <SelectTrigger id="documentType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedCountry?.documentTypes.map(type => (
                      <SelectItem key={type} value={type}>
                        {DOCUMENT_TYPE_LABELS[type]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 md:space-y-2">
                <Label htmlFor="documentNumber" className="text-sm">Número Documento</Label>
                <Input
                  id="documentNumber"
                  value={formData.documentNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, documentNumber: e.target.value }))}
                  required
                  className="h-10"
                />
              </div>
            </div>

            <div className="flex items-start gap-2 py-3 md:py-4 border-t">
              <Checkbox
                id="terms"
                checked={termsAccepted}
                onCheckedChange={(checked) => setTermsAccepted(checked as boolean)}
                className="mt-1"
              />
              <Label htmlFor="terms" className="text-xs md:text-sm leading-relaxed cursor-pointer">
                Acepto los términos y condiciones para el procesamiento de datos.
              </Label>
            </div>
          </div>

          <div className="space-y-2">
            <Button type="submit" className="w-full h-10 md:h-11 text-sm md:text-base" disabled={loading || !termsAccepted}>
              {loading ? 'Creando Cuenta...' : 'Crear Cuenta'}
            </Button>
            
            {onSwitchToLogin && (
              <Button
                type="button"
                variant="ghost"
                className="w-full h-10 text-sm"
                onClick={() => {
                  onOpenChange(false)
                  onSwitchToLogin()
                }}
              >
                ¿Ya tienes cuenta? Inicia Sesión
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
