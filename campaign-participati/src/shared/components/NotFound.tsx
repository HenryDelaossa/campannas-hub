import { Button } from '@/shared/components/ui/button'
import { HouseIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="text-center space-y-6 max-w-md">
        {/* Icono animado */}
        <div className="relative">
          <MagnifyingGlassIcon 
            size={120} 
            weight="thin" 
            className="text-muted-foreground/20 mx-auto"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-6xl font-bold text-accent">404</span>
          </div>
        </div>

        {/* Mensaje */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">
            Página no encontrada
          </h1>
          <p className="text-muted-foreground">
            Lo sentimos, la página que buscas no existe o ha sido movida.
          </p>
        </div>

        {/* Botón de regreso */}
        <Link to="/">
          <Button size="lg" className="gap-2">
            <HouseIcon size={20} weight="fill" />
            Volver al inicio
          </Button>
        </Link>

        {/* Enlaces útiles */}
        <div className="pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground mb-3">
            También puedes visitar:
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link to="/" className="text-sm text-accent hover:underline">
              Campañas
            </Link>
            <Link to="/my-applications" className="text-sm text-accent hover:underline">
              Mis Aplicaciones
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
