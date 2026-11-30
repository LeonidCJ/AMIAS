import { Body, Controller, Get, Patch, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { RegisterDto } from '../application/dtos/register.dto';
import { LoginDto } from '../application/dtos/login.dto';
import { UpdateAccountCredentialsDto } from '../application/dtos/update-account-credentials.dto';
import {
  DisableTwoFactorDto,
  EnableTwoFactorDto,
  VerifyLoginTwoFactorDto,
} from '../application/dtos/two-factor.dto';
import { RegisterUserUseCase } from '../application/use-cases/register-user.use-case';
import { LoginUserUseCase } from '../application/use-cases/login-user.use-case';
import { RefreshSessionUseCase } from '../application/use-cases/refresh-session.use-case';
import { UpdateAccountCredentialsUseCase } from '../application/use-cases/update-account-credentials.use-case';
import { TwoFactorUseCases } from '../application/use-cases/two-factor.use-cases';
import { JwtAuthGuard } from '../infrastructure/guards/jwt-auth.guard';
import { PrismaService } from '../../../prisma/prisma.service';
import { UserRole } from '../domain/user.entity';
import { Role } from '@prisma/client';

const AUTH_THROTTLE = { default: { limit: Number(process.env.THROTTLE_AUTH_LIMIT || 15), ttl: 60_000 } };

function buildRefreshCookieOptions(includeMaxAge = true) {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? ('none' as const) : ('lax' as const),
    path: '/',
    ...(includeMaxAge ? { maxAge: 7 * 24 * 60 * 60 * 1000 } : {}),
  };
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly loginUserUseCase: LoginUserUseCase,
    private readonly refreshSessionUseCase: RefreshSessionUseCase,
    private readonly updateAccountCredentialsUseCase: UpdateAccountCredentialsUseCase,
    private readonly twoFactorUseCases: TwoFactorUseCases,
    private readonly prisma: PrismaService,
  ) {}

  private async issueAuthenticatedResponse(
    res: Response,
    tokens: { accessToken: string; refreshToken: string; user: { id: string; email: string; role: string } },
  ) {
    res.cookie('refreshToken', tokens.refreshToken, buildRefreshCookieOptions(true));

    const userProfile = await this.prisma.user.findUnique({
      where: { id: tokens.user.id },
    });

    return {
      requiresTwoFactor: false,
      message: 'Login successful',
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: tokens.user.id,
        email: tokens.user.email,
        role: tokens.user.role,
        customerName: userProfile?.customerName || tokens.user.email.split('@')[0],
        alias: userProfile?.alias || '',
        customerPhone: userProfile?.customerPhone || '',
      },
    };
  }

  @Post('register')
  @Throttle(AUTH_THROTTLE)
  async register(@Body() dto: RegisterDto) {
    const user = await this.registerUserUseCase.execute(
      dto.email,
      dto.password,
      dto.customerName,
      dto.customerPhone,
      UserRole.CLIENT,
      dto.alias,
    );
    return {
      message: 'User registered successfully',
      userId: user.id,
      email: user.email,
      role: user.role,
    };
  }

  @Post('login')
  @Throttle(AUTH_THROTTLE)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.loginUserUseCase.execute(dto.email, dto.password);

    if (result.requiresTwoFactor || !result.accessToken || !result.refreshToken) {
      return {
        requiresTwoFactor: true,
        tempToken: result.tempToken,
        email: result.user.email,
        message: 'Se requiere código de verificación 2FA.',
      };
    }

    return this.issueAuthenticatedResponse(res, {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: result.user,
    });
  }

  @Post('2fa/verify-login')
  @Throttle(AUTH_THROTTLE)
  async verifyTwoFactorLogin(
    @Body() dto: VerifyLoginTwoFactorDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.twoFactorUseCases.verifyChallengeAndLogin(
      dto.tempToken,
      dto.code,
    );
    return this.issueAuthenticatedResponse(res, result);
  }

  @Get('2fa/status')
  @UseGuards(JwtAuthGuard)
  async getTwoFactorStatus(@Req() req: Request & { user?: { userId: string } }) {
    return this.twoFactorUseCases.getStatus(req.user!.userId);
  }

  @Post('2fa/setup')
  @UseGuards(JwtAuthGuard)
  async setupTwoFactor(@Req() req: Request & { user?: { userId: string } }) {
    return this.twoFactorUseCases.beginSetup(req.user!.userId);
  }

  @Post('2fa/enable')
  @UseGuards(JwtAuthGuard)
  async enableTwoFactor(
    @Req() req: Request & { user?: { userId: string } },
    @Body() dto: EnableTwoFactorDto,
  ) {
    return this.twoFactorUseCases.confirmEnable(req.user!.userId, dto.code);
  }

  @Post('2fa/disable')
  @UseGuards(JwtAuthGuard)
  async disableTwoFactor(
    @Req() req: Request & { user?: { userId: string } },
    @Body() dto: DisableTwoFactorDto,
  ) {
    return this.twoFactorUseCases.disable(req.user!.userId, dto.currentPassword, dto.code);
  }

  @Post('refresh')
  @Throttle(AUTH_THROTTLE)
  async refresh(
    @Req() req: Request,
    @Body() body: { refreshToken?: string } | undefined,
    @Res({ passthrough: true }) res: Response,
  ) {
    const incomingRefreshToken = req.cookies?.refreshToken || body?.refreshToken;
    const { accessToken, refreshToken, user } = await this.refreshSessionUseCase.execute(incomingRefreshToken);

    res.cookie('refreshToken', refreshToken, buildRefreshCookieOptions(true));

    return {
      message: 'Session rotated successfully',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }

  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const incomingRefreshToken = req.cookies?.refreshToken;
    this.refreshSessionUseCase.revokeToken(incomingRefreshToken);

    res.clearCookie('refreshToken', buildRefreshCookieOptions(false));

    return {
      message: 'Session closed and refreshToken revoked successfully',
    };
  }

  @Get('support-contact')
  async getSupportContact() {
    const admins = await this.prisma.user.findMany({
      where: { role: Role.ADMIN, customerPhone: { not: null } },
      orderBy: { createdAt: 'asc' },
      select: { customerPhone: true },
    });
    const rawDigits =
      admins.map((a) => (a.customerPhone || '').replace(/\D/g, '')).find((d) => d.length >= 9) ||
      '910421655';
    const localDigits =
      rawDigits.startsWith('51') && rawDigits.length === 11 ? rawDigits.slice(2) : rawDigits;
    const whatsappNumber =
      localDigits.length === 9 && localDigits.startsWith('9') ? `51${localDigits}` : rawDigits;
    return {
      whatsappNumber,
      displayPhone: localDigits,
    };
  }

  @Patch('account-credentials')
  @UseGuards(JwtAuthGuard)
  async updateAccountCredentials(
    @Req() req: Request & { user?: { userId: string } },
    @Body() dto: UpdateAccountCredentialsDto,
  ) {
    const result = await this.updateAccountCredentialsUseCase.execute(req.user!.userId, dto);
    return {
      message: 'Credenciales de cuenta actualizadas de forma segura.',
      ...result,
    };
  }
}
