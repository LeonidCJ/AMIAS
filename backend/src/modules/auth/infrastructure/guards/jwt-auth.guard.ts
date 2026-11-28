import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Optional,
} from '@nestjs/common';
import { JwtService } from '../services/jwt.service';
import { PrismaService } from '../../../../prisma/prisma.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @Optional() private readonly prisma?: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization header');
    }

    const token = authHeader.split(' ')[1];
    const payload = this.jwtService.verify(token, 'access');

    let liveRole = payload.role;
    let liveEmail = payload.email;

    if (this.prisma) {
      const userRecord = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { role: true, email: true },
      });
      if (!userRecord) {
        throw new UnauthorizedException('Cuenta no encontrada o revocada.');
      }
      liveRole = userRecord.role;
      liveEmail = userRecord.email;
    }

    request.user = {
      userId: payload.sub,
      email: liveEmail,
      role: liveRole,
    };

    return true;
  }
}
