import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { Roles } from '../infrastructure/decorators/roles.decorator';
import { JwtAuthGuard } from '../infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../infrastructure/guards/roles.guard';
import { UserRole } from '../domain/user.entity';
import { UpdateUserRoleDto } from '../application/dtos/update-user-role.dto';
import { ManageUserRolesUseCase } from '../application/use-cases/manage-user-roles.use-case';

@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class UsersAdminController {
  constructor(private readonly manageUserRolesUseCase: ManageUserRolesUseCase) {}

  @Get()
  async listUsers(@Query('q') q?: string) {
    return this.manageUserRolesUseCase.listUsersAndAudit(q);
  }

  @Patch(':id/role')
  async updateUserRole(
    @Param('id') targetUserId: string,
    @Req() req: Request & { user?: { userId: string } },
    @Body() dto: UpdateUserRoleDto,
  ) {
    return this.manageUserRolesUseCase.changeUserRole({
      actorUserId: req.user!.userId,
      targetUserId,
      newRole: dto.role,
      currentPassword: dto.currentPassword,
      reason: dto.reason,
    });
  }
}
