import { RegisterRequest } from '@/features/auth/services/auth.service'
import { apiClient } from '@/shared/lib/api/client'
import { AuthState, PasswordStatus, Session, User } from '@/shared/types'
import { createContext, ReactNode, useContext, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useLogin as useLoginMutation, useLogout as useLogoutMutation, useMe, useRegister as useRegisterMutation } from './use-auth-api'

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  register: (userData: Omit<User, 'id' | 'role' | 'sessionId' | 'createdAt'>, password: string) => Promise<boolean>
  checkAuth: () => void
  isLoading: boolean
  passwordStatus: PasswordStatus | null
  showChangePassword: boolean
  forceChangePassword: boolean
  openChangePassword: () => void
  closeChangePassword: () => void
  onPasswordChanged: (newPasswordStatus: PasswordStatus) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [currentSession, setCurrentSession] = useState<Session | null>(null)
  const [passwordStatus, setPasswordStatus] = useState<PasswordStatus | null>(null)
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [forceChangePassword, setForceChangePassword] = useState(false)
  
  const { data: meData, isLoading, refetch } = useMe(true)
  const loginMutation = useLoginMutation()
  const registerMutation = useRegisterMutation()
  const logoutMutation = useLogoutMutation()

  // Configurar el handler de errores de autenticación en el ApiClient
  useEffect(() => {
    apiClient.setAuthErrorHandler(() => {
      // Limpiar el estado de usuario
      setCurrentUser(null)
      setCurrentSession(null)
      // Mostrar mensaje de error
      toast.error('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
    })
  }, [])

  useEffect(() => {
    if (meData?.user) {
      setCurrentUser(meData.user)
      if (meData.session) {
        setCurrentSession(meData.session)
      }
      if (meData.passwordStatus) {
        setPasswordStatus(meData.passwordStatus)
        if (meData.passwordStatus.expired) {
          setForceChangePassword(true)
          setShowChangePassword(true)
        }
      }
    } else if (!isLoading) {
      setCurrentUser(null)
      setCurrentSession(null)
      setPasswordStatus(null)
      setForceChangePassword(false)
    }
  }, [meData, isLoading])

  const checkAuth = () => {
    refetch()
  }

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const result = await loginMutation.mutateAsync({ email, password })
      setCurrentUser(result.user)
      setCurrentSession(result.session)
      
      // el login ya devuelve el passwordStatus, no hace falta re-fetch
      if ((result as any).passwordStatus) {
        const ps = (result as any).passwordStatus as PasswordStatus
        setPasswordStatus(ps)
        if (ps.expired) {
          setForceChangePassword(true)
          setShowChangePassword(true)
        } else if (ps.needsChange) {
          // el toast lo muestra LoginDialog tras cerrar
        }
      } else {
        // la API no devolvió passwordStatus, forzar refetch
        setTimeout(() => refetch(), 500)
      }
      
      return true
    } catch (error) {
      return false
    }
  }

  const logout = async (): Promise<void> => {
    // recordatorio antes de cerrar sesión si la contraseña está por vencer
    if (passwordStatus?.needsChange && !passwordStatus?.expired) {
      toast.warning('Recuerda cambiar tu contraseña', {
        description: `Te quedan ${passwordStatus.daysUntilExpiration} día${passwordStatus.daysUntilExpiration === 1 ? '' : 's'} para que expire tu contraseña.`,
        duration: 6000,
      })
    }
    try {
      await logoutMutation.mutateAsync()
    } catch (error) {
      // Error handled by mutation
    } finally {
      setCurrentUser(null)
      setCurrentSession(null)
      setPasswordStatus(null)
      setForceChangePassword(false)
      setShowChangePassword(false)
    }
  }

  const register = async (
    userData: Omit<User, 'id' | 'role' | 'sessionId' | 'createdAt'>,
    password: string
  ): Promise<boolean> => {
    try {
      const registerData: RegisterRequest = {
        email: userData.email,
        password,
        firstName: userData.firstName,
        lastName: userData.lastName,
        phone: userData.phone,
        phoneCountryCode: userData.phoneCountryCode,
        address: userData.address,
        addressCountry: userData.addressCountry,
        documentType: userData.documentType,
        documentNumber: userData.documentNumber,
        birthCountry: userData.birthCountry,
        termsAccepted: userData.termsAcceptedAt ? true : false,
      }
      
      const result = await registerMutation.mutateAsync(registerData)
      setCurrentUser(result.user)
      setCurrentSession(result.session)
      return true
    } catch (error) {
      return false
    }
  }

  const openChangePassword = () => setShowChangePassword(true)
  const closeChangePassword = () => {
    if (!forceChangePassword) setShowChangePassword(false)
  }

  const onPasswordChanged = (newPasswordStatus: PasswordStatus) => {
    setPasswordStatus(newPasswordStatus)
    setForceChangePassword(false)
    setShowChangePassword(false)
  }

  const value: AuthContextType = {
    user: currentUser,
    session: currentSession,
    passwordStatus: passwordStatus,
    isAuthenticated: !!currentUser && !!currentSession,
    login,
    logout,
    register,
    checkAuth,
    isLoading: isLoading || loginMutation.isPending || registerMutation.isPending || logoutMutation.isPending,
    showChangePassword,
    forceChangePassword,
    openChangePassword,
    closeChangePassword,
    onPasswordChanged,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
