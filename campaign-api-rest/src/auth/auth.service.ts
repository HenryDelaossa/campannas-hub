import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { compare, hash } from 'bcrypt';
import { Repository } from 'typeorm';
import { Session } from '../entities/session.entity';
import { User } from '../entities/user.entity';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

const PASSWORD_EXPIRY_DAYS = 90; // 3 months
const PASSWORD_WARNING_DAYS = 7;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, password, termsAccepted, ...userData } = registerDto;

    // Verificar si el usuario ya existe
    const existingUser = await this.userRepository.findOne({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictException('El email ya está registrado');
    }

    if (!termsAccepted) {
      throw new ConflictException('Debe aceptar los términos y condiciones');
    }

    // Hash password
    const passwordHash = await hash(password, 10);
    const now = Date.now().toString();

    // Crear usuario
    const user = this.userRepository.create({
      email: email.toLowerCase(),
      passwordHash,
      ...userData,
      termsAcceptedAt: now,
      passwordCreatedAt: now,
      createdAt: now,
    });

    await this.userRepository.save(user);

    // Crear sesión
    const { session, accessToken, refreshToken } =
      await this.createSession(user);

    return {
      user: this.sanitizeUser(user),
      passwordStatus: this.computePasswordStatus(user.passwordCreatedAt),
      session: {
        userId: session.userId,
        sessionId: session.id,
        accessToken: session.accessToken,
        createdAt: session.createdAt.getTime(),
        expiresAt: session.expiresAt.getTime(),
      },
      accessToken,
      refreshToken,
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Buscar usuario
    const user = await this.userRepository.findOne({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    // Verificar contraseña
    const isValidPassword = await compare(password, user.passwordHash);

    if (!isValidPassword) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    // Crear sesión
    const { session, accessToken, refreshToken } =
      await this.createSession(user);

    return {
      user: this.sanitizeUser(user),
      passwordStatus: this.computePasswordStatus(user.passwordCreatedAt),
      session: {
        userId: session.userId,
        sessionId: session.id,
        accessToken: session.accessToken,
        createdAt: session.createdAt.getTime(),
        expiresAt: session.expiresAt.getTime(),
      },
      accessToken,
      refreshToken,
    };
  }

  async logout(sessionId: string) {
    await this.sessionRepository.delete({ id: sessionId });
    return { message: 'Sesión cerrada exitosamente' };
  }

  async getMe(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    // Buscar la sesión activa del usuario
    const session = await this.sessionRepository.findOne({
      where: { userId: user.id },
      order: { createdAt: 'DESC' }, // Obtener la sesión más reciente
    });

    return {
      user: this.sanitizeUser(user),
      passwordStatus: this.computePasswordStatus(user.passwordCreatedAt),
      session: session
        ? {
            userId: session.userId,
            sessionId: session.id,
            accessToken: session.accessToken,
            createdAt: session.createdAt.getTime(),
            expiresAt: session.expiresAt.getTime(),
          }
        : null,
    };
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto) {
    const { currentPassword, newPassword } = changePasswordDto;

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('Usuario no encontrado');

    const isValid = await compare(currentPassword, user.passwordHash);
    if (!isValid)
      throw new BadRequestException('La contraseña actual es incorrecta');

    if (currentPassword === newPassword)
      throw new BadRequestException(
        'La nueva contraseña no puede ser igual a la actual',
      );

    const newPasswordHash = await hash(newPassword, 10);
    const now = Date.now().toString();

    user.passwordHash = newPasswordHash;
    user.passwordCreatedAt = now;
    await this.userRepository.save(user);

    return {
      message: 'Contraseña actualizada correctamente',
      passwordStatus: this.computePasswordStatus(now),
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      // Verificar el refresh token
      const payload = this.jwtService.verify<JwtPayload & { type: string }>(
        refreshToken,
      );

      if (payload.type !== 'refresh')
        throw new UnauthorizedException('Token inválido');

      // Buscar sesión con este refresh token
      const session = await this.sessionRepository.findOne({
        where: { refreshToken },
      });

      if (!session) {
        throw new UnauthorizedException('Sesión no encontrada');
      }

      // Verificar que no haya expirado
      if (new Date() > session.refreshExpiresAt) {
        await this.sessionRepository.delete({ id: session.id });
        throw new UnauthorizedException('Sesión expirada');
      }

      // Buscar usuario
      const user = await this.userRepository.findOne({
        where: { id: payload.userId },
      });

      if (!user) {
        throw new UnauthorizedException('Usuario no encontrado');
      }

      // Generar nuevo access token
      const jwtPayload: JwtPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
      };

      const newAccessToken = this.jwtService.sign(jwtPayload, {
        expiresIn: '15m',
      });
      const accessExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

      // Actualizar sesión con nuevo access token
      session.accessToken = newAccessToken;
      session.expiresAt = accessExpiresAt;
      await this.sessionRepository.save(session);

      return {
        accessToken: newAccessToken,
        expiresAt: accessExpiresAt.getTime(),
      };
    } catch (error) {
      this.logger.error('Error refreshing token', error);
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }

  private async createSession(user: User) {
    // Invalidar todas las sesiones anteriores del usuario
    // Solo puede haber una sesión activa por usuario
    await this.sessionRepository.delete({ userId: user.id });

    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    // Access token: 15 minutos
    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });

    // Refresh token: 7 días
    const refreshPayload = { userId: user.id, type: 'refresh' };
    const refreshToken = this.jwtService.sign(refreshPayload, {
      expiresIn: '7d',
    });

    const now = new Date();
    const accessExpiresAt = new Date(now.getTime() + 15 * 60 * 1000); // 15 minutos
    const refreshExpiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 días

    const session = this.sessionRepository.create({
      userId: user.id,
      accessToken,
      refreshToken,
      expiresAt: accessExpiresAt,
      refreshExpiresAt,
    });

    await this.sessionRepository.save(session);

    return { session, accessToken, refreshToken };
  }

  private computePasswordStatus(passwordCreatedAt: string) {
    const createdAt = parseInt(passwordCreatedAt);
    const now = Date.now();
    const msElapsed = now - createdAt;
    const daysElapsed = Math.floor(msElapsed / (1000 * 60 * 60 * 24));
    const daysUntilExpiration = Math.max(PASSWORD_EXPIRY_DAYS - daysElapsed, 0);
    const expired = daysElapsed >= PASSWORD_EXPIRY_DAYS;
    const needsChange = expired || daysUntilExpiration <= PASSWORD_WARNING_DAYS;
    return { expired, needsChange, daysUntilExpiration };
  }

  private sanitizeUser(user: User) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...userWithoutPassword } = user;
    return {
      ...userWithoutPassword,
      termsAcceptedAt: parseInt(userWithoutPassword.termsAcceptedAt),
      passwordCreatedAt: parseInt(userWithoutPassword.passwordCreatedAt),
      createdAt: parseInt(userWithoutPassword.createdAt),
    };
  }
}
