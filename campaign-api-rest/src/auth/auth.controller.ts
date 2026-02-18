import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { User } from '../entities/user.entity';
import { AuthService } from './auth.service';
import { GetUser } from './decorators/get-user.decorator';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private setCookies(res: Response, accessToken: string, refreshToken: string) {
    const isProduction = process.env.NODE_ENV === 'production';

    // Configuración para desarrollo local (HTTP, diferentes puertos)
    // En desarrollo, no usamos sameSite para permitir cookies entre localhost:80 y localhost:3001
    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      maxAge: 15 * 60 * 1000, // 15 minutos para access token
      path: '/',
      ...(isProduction && { sameSite: 'none' as const }),
    };

    // Access Token Cookie (15 minutos)
    res.cookie('campaign_app_access', accessToken, cookieOptions);

    // Refresh Token Cookie (7 días)
    res.cookie('campaign_app_refresh', refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días
    });
  }

  private clearCookies(res: Response) {
    res.clearCookie('campaign_app_access', { path: '/' });
    res.clearCookie('campaign_app_refresh', { path: '/' });
  }

  @Post('register')
  async register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.register(registerDto);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return {
      user: result.user,
      session: result.session,
    };
  }

  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(loginDto);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return {
      user: result.user,
      session: result.session,
    };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(
    @Query('sessionId') sessionId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.logout(sessionId);
    this.clearCookies(res);
    return { message: 'Logout successful' };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@GetUser() user: User) {
    return this.authService.getMe(user.id);
  }

  @Post('change-password')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @GetUser() user: User,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(user.id, changePasswordDto);
  }

  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies?.campaign_app_refresh as
      | string
      | undefined;
    if (!refreshToken) {
      throw new UnauthorizedException('No refresh token provided');
    }
    const result = await this.authService.refreshToken(refreshToken);

    const isProduction = process.env.NODE_ENV === 'production';
    res.cookie('campaign_app_access', result.accessToken, {
      httpOnly: true,
      secure: isProduction,
      maxAge: 15 * 60 * 1000,
      path: '/',
      ...(isProduction && { sameSite: 'none' as const }),
    });
    return { expiresAt: result.expiresAt };
  }
}
