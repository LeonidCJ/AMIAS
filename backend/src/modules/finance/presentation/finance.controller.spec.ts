import 'reflect-metadata';
import { ROLES_KEY } from '../../auth/infrastructure/decorators/roles.decorator';
import { UserRole } from '../../auth/domain/user.entity';
import { FinanceController } from './finance.controller';

describe('FinanceController RBAC', () => {
  it('restricts the entire FinanceController exclusively to ADMIN role', () => {
    const roles = Reflect.getMetadata(ROLES_KEY, FinanceController);
    expect(roles).toEqual([UserRole.ADMIN]);
  });
});
