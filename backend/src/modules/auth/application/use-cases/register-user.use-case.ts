import { Inject, Injectable, Optional } from '@nestjs/common';
import * as argon2 from 'argon2';
import { USER_REPOSITORY, UserRepository } from '../../domain/user.repository';
import { UserEntity, UserRole } from '../../domain/user.entity';
import { DomainException } from '../../../../core/exceptions/domain.exception';
import { PrismaService } from '../../../../prisma/prisma.service';
import { BrevoMailService } from '../../../../core/mail/brevo-mail.service';

@Injectable()
export class RegisterUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
    private readonly prisma: PrismaService,
    @Optional()
    private readonly mailService?: BrevoMailService,
  ) {}

  async execute(
    email: string,
    password: string,
    customerName?: string,
    customerPhone?: string,
    role?: UserRole,
    alias?: string,
  ): Promise<UserEntity> {
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new DomainException(`El correo electrónico '${email}' ya se encuentra registrado.`);
    }

    const passwordHash = await argon2.hash(password);
    const assignedRole = role || UserRole.CLIENT;

    const newUser = new UserEntity(
      '',
      email,
      passwordHash,
      assignedRole,
      new Date(),
    );

    const savedUser = await this.userRepository.save(newUser);
    const cleanAlias = alias?.trim().slice(0, 16);

    // Update customerName, alias and customerPhone on created user
    if (customerName || customerPhone || cleanAlias) {
      await this.prisma.user.update({
        where: { id: savedUser.id },
        data: {
          ...(customerName ? { customerName: customerName.trim() } : {}),
          ...(cleanAlias ? { alias: cleanAlias } : {}),
          ...(customerPhone ? { customerPhone: customerPhone.trim() } : {}),
        },
      });
    }

    if (this.mailService) {
      await this.mailService.sendWelcomeEmail({
        to: savedUser.email,
        customerName: customerName?.trim() || cleanAlias,
      });
    }

    return savedUser;
  }
}
