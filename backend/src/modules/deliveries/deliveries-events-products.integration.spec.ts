import { ForbiddenException, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { DeliveriesController } from './deliveries.controller';
import { ConcertEventsController } from '../concert-events/presentation/concert-events.controller';
import { CreateConcertEventUseCase } from '../concert-events/application/use-cases/create-concert-event.use-case';
import { ListActiveEventsUseCase } from '../concert-events/application/use-cases/list-active-events.use-case';
import { CONCERT_EVENT_REPOSITORY } from '../concert-events/domain/concert-event.repository';
import { ProductsController } from '../products/presentation/products.controller';
import { CreateProductUseCase } from '../products/application/use-cases/create-product.use-case';
import { ListActiveProductsUseCase } from '../products/application/use-cases/list-active-products.use-case';
import { PRODUCT_REPOSITORY } from '../products/domain/product.repository';
import { ProductEntity } from '../products/domain/product.entity';
import { PrismaService } from '../../prisma/prisma.service';
import { CloudinaryMediaService } from '../../core/storage/cloudinary-media.service';
import { JwtAuthGuard } from '../auth/infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/infrastructure/guards/roles.guard';

describe('Fase 1 & Fase 2 HTTP API Integration (Deliveries, Special Events & Multi-Variant Products)', () => {
  let app: INestApplication;
  let activeRole = 'ADMIN';

  const prismaMock = {
    deliveryShowcase: {
      findMany: jest.fn().mockResolvedValue([
        { id: 'del-1', imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/e1.jpg', caption: 'Lima', location: 'Miraflores', isActive: true, sortOrder: 0 },
      ]),
      create: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'del-new', ...data })),
      findUnique: jest.fn().mockResolvedValue({ id: 'del-1' }),
      update: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'del-1', ...data })),
      deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
  };

  const eventRepoMock = {
    save: jest.fn().mockImplementation((e) => Promise.resolve({ ...e, id: 'evt-special-1' })),
    findAll: jest.fn().mockResolvedValue([]),
    findById: jest.fn(),
    updateById: jest.fn(),
    deleteById: jest.fn(),
  };

  const productRepoMock = {
    save: jest.fn().mockImplementation((p, sizeIds, variants) =>
      Promise.resolve(
        new ProductEntity(
          'prod-multi-1',
          p.name,
          p.description,
          p.basePrice,
          p.concertEventId,
          p.cutId,
          sizeIds,
          p.imageUrl,
          true,
          new Date(),
          new Date(),
          undefined,
          { id: p.cutId, name: 'Boxy Fit', grammageGsm: 240 },
          sizeIds.map((s: string) => ({ sizeId: s, label: 'M' })),
          0,
          0,
          p.colorId,
          { id: 'col-black', name: 'Negro', hexCode: '#0B0B0B' },
          null,
          (variants?.cutIds || [p.cutId]).map((id: string) => ({ id, name: id, grammageGsm: 240 })),
          (variants?.colorVariants || []).map((v: any, idx: number) => ({
            colorId: v.colorId,
            imageUrl: v.imageUrl || null,
            sortOrder: idx,
          })),
        ),
      ),
    ),
    findAllActive: jest.fn().mockResolvedValue([]),
    findBestSellers: jest.fn().mockResolvedValue([]),
    findById: jest.fn().mockResolvedValue(null),
    updateById: jest.fn(),
    updateDiscount: jest.fn(),
    deleteById: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [DeliveriesController, ConcertEventsController, ProductsController],
      providers: [
        { provide: PrismaService, useValue: prismaMock },
        CloudinaryMediaService,
        CreateConcertEventUseCase,
        ListActiveEventsUseCase,
        { provide: CONCERT_EVENT_REPOSITORY, useValue: eventRepoMock },
        CreateProductUseCase,
        ListActiveProductsUseCase,
        { provide: PRODUCT_REPOSITORY, useValue: productRepoMock },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (ctx: any) => {
          ctx.switchToHttp().getRequest().user = { userId: 'u-1', role: activeRole };
          return true;
        },
      })
      .overrideGuard(RolesGuard)
      .useValue({
        canActivate: () => {
          if (activeRole === 'CLIENT') throw new ForbiddenException('Acceso denegado');
          return true;
        },
      })
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    activeRole = 'ADMIN';
  });

  it('GET /deliveries/showcase serves public active showcase without auth', async () => {
    const res = await request(app.getHttpServer()).get('/deliveries/showcase').expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0].id).toBe('del-1');
  });

  it('POST /deliveries/showcase blocks CLIENT role (403) and blocks javascript: URLs (400)', async () => {
    activeRole = 'CLIENT';
    await request(app.getHttpServer())
      .post('/deliveries/showcase')
      .send({ imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/a.jpg' })
      .expect(403);

    activeRole = 'ADMIN';
    await request(app.getHttpServer())
      .post('/deliveries/showcase')
      .send({ imageUrl: 'javascript:alert(1)' })
      .expect(400);
  });

  it('POST /concert-events creates SPECIAL_EVENT without venue/capacity/eventDate', async () => {
    const res = await request(app.getHttpServer())
      .post('/concert-events')
      .send({ name: 'Navidad AMIAS', eventType: 'SPECIAL_EVENT' })
      .expect(201);

    expect(res.body.event).toMatchObject({
      name: 'Navidad AMIAS',
      eventType: 'SPECIAL_EVENT',
      venue: null,
      capacity: null,
      eventDate: null,
    });
  });

  it('POST /products persists multi-cut and multi-color variants at a single basePrice', async () => {
    const res = await request(app.getHttpServer())
      .post('/products')
      .send({
        name: 'Polo Especial Tour',
        basePrice: 69,
        cutIds: ['cut-boxy', 'cut-oversize', 'cut-regular'],
        colorVariants: [
          { colorId: 'col-black', imageUrl: '/images/studio/black-tee-front.jpg' },
          { colorId: 'col-white', imageUrl: '/images/studio/white-tee-front.jpg' },
        ],
        sizeIds: ['size-m', 'size-l'],
      })
      .expect(201);

    expect(res.body.product.basePrice).toBe(69);
    expect(res.body.product.cuts).toHaveLength(3);
    expect(res.body.product.colorVariants).toHaveLength(2);
    expect(res.body.product.imageUrl).toBe('/images/studio/black-tee-front.jpg');
  });

  it('POST /products rejects unknown fields via forbidNonWhitelisted', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .send({
        name: 'Polo Test',
        basePrice: 60,
        cutIds: ['cut-boxy'],
        sizeIds: ['size-m'],
        injectedPriceOverride: 1,
      })
      .expect(400);
  });
});
