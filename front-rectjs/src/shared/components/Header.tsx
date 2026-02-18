import { LoginDialog } from '@/features/auth/components/LoginDialog'
import { RegisterDialog } from '@/features/auth/components/RegisterDialog'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { useTheme } from '@/hooks/use-theme'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/shared/components/ui/sheet'
import { CaretDownIcon, ListIcon, LockKeyIcon, MegaphoneIcon, MoonIcon, ShieldIcon, SignOutIcon, SunIcon, UserIcon, WarningIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

export function Header() {
  const { user, isAuthenticated, logout, passwordStatus, openChangePassword } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [showLogin, setShowLogin] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const location = useLocation()

  const handleLogout = () => {
    logout()
    setShowMobileMenu(false)
  }

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="w-full flex h-12 lg:h-14 items-center justify-between px-4 md:px-6 lg:px-8 2xl:px-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 min-w-0 flex-shrink">
            <MegaphoneIcon size={28} weight="fill" className="text-accent flex-shrink-0 md:w-8 md:h-8" />
            <div className="min-w-0">
              <h1 className="text-base md:text-xl font-semibold tracking-tight truncate">
                Centro de Campañas
              </h1>
              <p className="text-xs text-muted-foreground hidden lg:block">
                Descubre y Participa
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {isAuthenticated && (
              <>
                <Button
                  variant={location.pathname === '/' ? 'default' : 'ghost'}
                  size="sm"
                  asChild
                >
                  <Link to="/">Campañas</Link>
                </Button>
                <Button
                  variant={location.pathname === '/my-applications' ? 'default' : 'ghost'}
                  size="sm"
                  asChild
                  className="hidden lg:flex"
                >
                  <Link to="/my-applications">Mis Aplicaciones</Link>
                </Button>
                <Button
                  variant={location.pathname === '/my-applications' ? 'default' : 'ghost'}
                  size="sm"
                  asChild
                  className="lg:hidden"
                >
                  <Link to="/my-applications">Aplicaciones</Link>
                </Button>
                {user?.role === 'admin' && (
                  <Button
                    variant={location.pathname === '/admin' ? 'default' : 'ghost'}
                    size="sm"
                    asChild
                  >
                    <Link to="/admin">
                      <ShieldIcon size={16} className="mr-1" />
                      Admin
                    </Link>
                  </Button>
                )}
              </>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className="ml-2"
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            >
              {theme === 'dark' ? (
                <SunIcon size={20} weight="fill" />
              ) : (
                <MoonIcon size={20} weight="fill" />
              )}
            </Button>

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`ml-2 gap-1.5 ${passwordStatus?.needsChange ? 'text-yellow-600' : ''}`}
                  >
                    {passwordStatus?.needsChange
                      ? <WarningIcon size={16} weight="fill" className="text-yellow-500 flex-shrink-0" />
                      : <UserIcon size={18} className="flex-shrink-0" />}
                    <span className="hidden lg:inline font-medium text-sm truncate max-w-[140px]">
                      {user?.firstName} {user?.lastName}
                    </span>
                    {user?.role === 'admin' && (
                      <Badge variant="secondary" className="hidden lg:inline-flex text-xs">Admin</Badge>
                    )}
                    <CaretDownIcon size={14} className="flex-shrink-0 opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel className="font-normal">
                    <div className="text-sm font-medium">{user?.firstName} {user?.lastName}</div>
                    <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={openChangePassword}
                    className={passwordStatus?.needsChange ? 'text-yellow-600 focus:text-yellow-600' : ''}
                  >
                    {passwordStatus?.needsChange
                      ? <WarningIcon size={16} weight="fill" className="mr-2 text-yellow-500" />
                      : <LockKeyIcon size={16} className="mr-2" />}
                    Cambiar contraseña
                    {passwordStatus?.needsChange && (
                      <span className="ml-auto text-xs opacity-70">{passwordStatus.daysUntilExpiration}d</span>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={logout}
                    className="text-destructive focus:text-destructive"
                  >
                    <SignOutIcon size={16} className="mr-2" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowLogin(true)}
                  className="hidden lg:flex"
                >
                  Iniciar Sesión
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowLogin(true)}
                  className="lg:hidden"
                >
                  Ingresar
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => setShowRegister(true)}
                >
                  Registrarse
                </Button>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <Sheet open={showMobileMenu} onOpenChange={setShowMobileMenu}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="sm" className="flex-shrink-0">
                <ListIcon size={24} />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] sm:w-[320px]">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <MegaphoneIcon size={24} weight="fill" className="text-accent" />
                  Menú
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-4 mt-6">
                {isAuthenticated ? (
                  <>
                    {/* User Info */}
                    <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <UserIcon size={32} className="text-accent" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{user?.firstName} {user?.lastName}</div>
                        <div className="text-sm text-muted-foreground truncate">{user?.email}</div>
                        {user?.role === 'admin' && (
                          <Badge variant="secondary" className="text-xs mt-1">Admin</Badge>
                        )}
                      </div>
                    </div>

                    {/* Navigation Links */}
                    <div className="flex flex-col gap-2">
                      <Button
                        variant={location.pathname === '/' ? 'default' : 'ghost'}
                        className="w-full justify-start"
                        asChild
                        onClick={() => setShowMobileMenu(false)}
                      >
                        <Link to="/">Campañas</Link>
                      </Button>
                      <Button
                        variant={location.pathname === '/my-applications' ? 'default' : 'ghost'}
                        className="w-full justify-start"
                        asChild
                        onClick={() => setShowMobileMenu(false)}
                      >
                        <Link to="/my-applications">Mis Aplicaciones</Link>
                      </Button>
                      {user?.role === 'admin' && (
                        <Button
                          variant={location.pathname === '/admin' ? 'default' : 'ghost'}
                          className="w-full justify-start"
                          asChild
                          onClick={() => setShowMobileMenu(false)}
                        >
                          <Link to="/admin">
                            <ShieldIcon size={16} className="mr-2" />
                            Panel Admin
                          </Link>
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        className={`w-full justify-start ${passwordStatus?.needsChange ? 'border-yellow-500 text-yellow-600' : ''}`}
                        onClick={() => {
                          setShowMobileMenu(false)
                          openChangePassword()
                        }}
                      >
                        {passwordStatus?.needsChange
                          ? <WarningIcon size={16} weight="fill" className="mr-2 text-yellow-500" />
                          : <LockKeyIcon size={16} className="mr-2" />}
                        Cambiar Contraseña
                        {passwordStatus?.needsChange && (
                          <span className="ml-auto text-xs text-yellow-600">
                            {passwordStatus.daysUntilExpiration}d
                          </span>
                        )}
                      </Button>
                    </div>

                    {/* Theme Toggle */}
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={toggleTheme}
                    >
                      {theme === 'dark' ? (
                        <>
                          <SunIcon size={20} weight="fill" className="mr-2" />
                          Modo Claro
                        </>
                      ) : (
                        <>
                          <MoonIcon size={20} weight="fill" className="mr-2" />
                          Modo Oscuro
                        </>
                      )}
                    </Button>

                    {/* Logout */}
                    <Button
                      variant="destructive"
                      className="w-full justify-start"
                      onClick={handleLogout}
                    >
                      <SignOutIcon size={16} className="mr-2" />
                      Cerrar Sesión
                    </Button>
                  </>
                ) : (
                  <>
                    {/* Guest Actions */}
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setShowMobileMenu(false)
                        setShowLogin(true)
                      }}
                    >
                      Iniciar Sesión
                    </Button>
                    <Button
                      variant="default"
                      className="w-full"
                      onClick={() => {
                        setShowMobileMenu(false)
                        setShowRegister(true)
                      }}
                    >
                      Registrarse
                    </Button>

                    {/* Theme Toggle for guests */}
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={toggleTheme}
                    >
                      {theme === 'dark' ? (
                        <>
                          <SunIcon size={20} weight="fill" className="mr-2" />
                          Modo Claro
                        </>
                      ) : (
                        <>
                          <MoonIcon size={20} weight="fill" className="mr-2" />
                          Modo Oscuro
                        </>
                      )}
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <LoginDialog
        open={showLogin}
        onOpenChange={setShowLogin}
        onSwitchToRegister={() => {
          setShowLogin(false)
          setShowRegister(true)
        }}
      />

      <RegisterDialog
        open={showRegister}
        onOpenChange={setShowRegister}
        onSwitchToLogin={() => {
          setShowRegister(false)
          setShowLogin(true)
        }}
      />
    </>
  )
}
