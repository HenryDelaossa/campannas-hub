import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import type { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { Repository } from 'typeorm';
import { Session } from '../../entities/session.entity';
import { JwtPayload } from '../interfaces/jwt-payload.interface';
interface DecodedToken {
  exp?: number;
  [key: string]: any;
}
@Injectable()
export class TokenRefreshInterceptor implements NestInterceptor {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();

    const accessToken = request.cookies?.campaign_app_access as
      | string
      | undefined;
    const refreshToken = request.cookies?.campaign_app_refresh as
      | string
      | undefined;

    // Si no hay accessToken pero hay refreshToken, intentar renovar automáticamente
    if (!accessToken && refreshToken) {
      await this.refreshAccessToken(refreshToken, response);
    } else if (accessToken) {
      // Verificar si el accessToken está por expirar (menos de 5 minutos)
      try {
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
        const decoded = this.jwtService.decode(accessToken) as DecodedToken;
        if (decoded?.exp) {
          const expiresIn = decoded.exp * 1000 - Date.now();
          const fiveMinutes = 5 * 60 * 1000;

          // Si expira en menos de 5 minutos y hay refreshToken, renovar
          if (expiresIn < fiveMinutes && refreshToken) {
            await this.refreshAccessToken(refreshToken, response);
          }
        }
      } catch {
        // Si el token está inválido pero hay refreshToken, intentar renovar
        if (refreshToken) await this.refreshAccessToken(refreshToken, response);
      }
    }

    return next.handle();
  }

  private async refreshAccessToken(
    refreshToken: string,
    response: Response,
  ): Promise<void> {
    try {
      // Verificar refresh token
      const payload = this.jwtService.verify<JwtPayload>(refreshToken);

      // Buscar sesión
      const session = await this.sessionRepository.findOne({
        where: { refreshToken },
        relations: ['user'],
      });

      if (!session) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Verificar que la sesión no haya expirado
      if (session.refreshExpiresAt < new Date()) {
        throw new UnauthorizedException('Refresh token expired');
      }

      // Generar nuevo access token con los datos completos del usuario
      const newAccessToken = this.jwtService.sign(
        {
          userId: payload.userId,
          email: session.user.email,
          role: session.user.role,
        } as JwtPayload,
        { expiresIn: '15m' },
      );

      // Actualizar cookie con nuevo access token
      const isProduction = process.env.NODE_ENV === 'production';
      response.cookie('campaign_app_access', newAccessToken, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        maxAge: 15 * 60 * 1000,
        path: '/',
      });
    } catch {
      // Si falla el refresh, limpiar cookies
      response.clearCookie('campaign_app_access', { path: '/' });
      response.clearCookie('campaign_app_refresh', { path: '/' });
      throw new UnauthorizedException('Session expired');
    }
  }
}
