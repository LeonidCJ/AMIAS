import { ServiceUnavailableException } from '@nestjs/common';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns status ok when PostgreSQL responds', async () => {
    const prisma = { $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]) };
    const media = { isConfigured: jest.fn().mockReturnValue(true) };
    const mail = { isConfigured: jest.fn().mockReturnValue(true) };
    const controller = new HealthController(prisma as never, media as never, mail as never);

    const res = await controller.check();
    expect(res.status).toBe('ok');
    expect(res.database).toBe('up');
    expect(res.cloudinaryConfigured).toBe(true);
    expect(res.brevoConfigured).toBe(true);
  });

  it('throws 503 ServiceUnavailableException when PostgreSQL is unreachable', async () => {
    const prisma = { $queryRaw: jest.fn().mockRejectedValue(new Error('ECONNREFUSED')) };
    const media = { isConfigured: jest.fn().mockReturnValue(false) };
    const mail = { isConfigured: jest.fn().mockReturnValue(false) };
    const controller = new HealthController(prisma as never, media as never, mail as never);

    await expect(controller.check()).rejects.toThrow(ServiceUnavailableException);
  });
});
