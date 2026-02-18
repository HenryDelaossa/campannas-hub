import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Progress } from '@/shared/components/ui/progress'
import { canApplyToCampaign, formatDate, getCampaignStatus } from '@/shared/lib/auth/auth'
import { Campaign } from '@/shared/types'
import { CalendarCheckIcon, CheckCircleIcon, CircleNotchIcon, EyeIcon, UsersIcon } from '@phosphor-icons/react'
import { motion } from 'framer-motion'

interface CampaignCardProps {
  campaign: Campaign
  onApply?: () => void
  onViewDetails?: () => void
  hasApplied?: boolean
  isAuthenticated?: boolean
  isApplying?: boolean
}

export function CampaignCard({ campaign, onApply, onViewDetails, hasApplied, isAuthenticated, isApplying = false }: CampaignCardProps) {
  const status = getCampaignStatus(campaign)
  const canApply = canApplyToCampaign(campaign)
  const participantPercentage = (campaign.currentParticipants / campaign.participantLimit) * 100

  const statusConfig = {
    active: { label: 'Activa', className: 'bg-accent text-accent-foreground' },
    full: { label: 'Llena', className: 'bg-secondary text-secondary-foreground' },
    expired: { label: 'Expirada', className: 'bg-muted text-muted-foreground' },
    upcoming: { label: 'Próxima', className: 'bg-primary text-primary-foreground' }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`h-full flex flex-col ${hasApplied ? 'border-accent border-2' : ''}`}>
        <CardHeader className="pb-2 pt-3 px-3 md:pt-4 md:pb-3 md:px-4 lg:px-5">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-sm md:text-base lg:text-base 2xl:text-lg line-clamp-2">{campaign.title}</CardTitle>
            <Badge className={`${statusConfig[status].className} flex-shrink-0 text-xs`}>
              {statusConfig[status].label}
            </Badge>
          </div>
          {campaign.category && (
            <Badge variant="outline" className="w-fit text-xs">
              {campaign.category}
            </Badge>
          )}
          <CardDescription className="line-clamp-2 text-xs lg:text-sm">{campaign.description}</CardDescription>
        </CardHeader>
        
        <CardContent className="flex-1 space-y-2 pb-2 px-3 md:px-4 lg:px-5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Participantes</span>
              <span className="font-medium">
                {campaign.currentParticipants} / {campaign.participantLimit}
              </span>
            </div>
            <Progress value={participantPercentage} className="h-1.5" />
          </div>

          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <CalendarCheckIcon size={13} className="flex-shrink-0" />
              <span className="truncate">{formatDate(campaign.startDate)} - {formatDate(campaign.endDate)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <UsersIcon size={13} className="flex-shrink-0" />
              <span className="line-clamp-1">
                {campaign.formFields?.length 
                  ? `${campaign.formFields.length} pregunta${campaign.formFields.length > 1 ? 's' : ''}`
                  : 'Sin preguntas'}
              </span>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex-col gap-1.5 pt-2 pb-3 px-3 md:px-4 lg:px-5">
          {onViewDetails && (
            <Button variant="outline" onClick={onViewDetails} className="w-full text-xs h-8">
              <EyeIcon size={15} className="mr-1.5" />
              Ver Detalles
            </Button>
          )}
          {hasApplied ? (
            <Button variant="outline" className="w-full text-xs h-8" disabled>
              <CheckCircleIcon size={15} className="mr-1.5" />
              Ya Aplicado
            </Button>
          ) : canApply && isAuthenticated ? (
            <Button onClick={onApply} className="w-full text-xs h-8" disabled={isApplying}>
              {isApplying ? (
                <>
                  <CircleNotchIcon size={15} className="mr-1.5 animate-spin" />
                  Aplicando...
                </>
              ) : (
                'Aplicar Ahora'
              )}
            </Button>
          ) : !isAuthenticated ? (
            <Button variant="secondary" onClick={onApply} className="w-full text-xs h-8" disabled={isApplying}>
              {isApplying ? (
                <>
                  <CircleNotchIcon size={15} className="mr-1.5 animate-spin" />
                  Procesando...
                </>
              ) : (
                'Inicia Sesión para Aplicar'
              )}
            </Button>
          ) : (
            <Button variant="outline" className="w-full text-xs h-8" disabled>
              No Disponible
            </Button>
          )}
        </CardFooter>
      </Card>
    </motion.div>
  )
}
