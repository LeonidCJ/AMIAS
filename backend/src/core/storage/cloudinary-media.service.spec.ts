import { CloudinaryMediaService } from './cloudinary-media.service';

describe('CloudinaryMediaService', () => {
  const prevEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...prevEnv };
  });

  it('falls back to Data URI when Cloudinary env variables are missing', async () => {
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;

    const service = new CloudinaryMediaService();
    expect(service.isConfigured()).toBe(false);

    const out = await service.uploadPrivateBuffer(Buffer.from('hello'), 'voucher.png', 'amias/receipts');
    expect(out.startsWith('data:image/png;base64,')).toBe(true);
  });

  it('generates signed private URLs when configured and stores cld-private pointers', () => {
    process.env.CLOUDINARY_CLOUD_NAME = 'demo_cloud';
    process.env.CLOUDINARY_API_KEY = '123456789';
    process.env.CLOUDINARY_API_SECRET = 'super_secret_test_key';

    const service = new CloudinaryMediaService();
    expect(service.isConfigured()).toBe(true);

    const signed = service.resolvePrivateSignedUrl('cld-private://image/amias/dtf-arts/art_1|png', 600);
    expect(signed).toContain('https://api.cloudinary.com/v1_1/demo_cloud/image/download');
    expect(signed).toContain('signature=');
    expect(signed).toContain('expires_at=');

    const preview = service.resolvePrivateDeliveryUrl('cld-private://image/amias/dtf-arts/art_1|png');
    expect(preview).toContain('https://res.cloudinary.com/demo_cloud/image/private/');
    expect(preview).toContain('amias/dtf-arts/art_1.png');
  });
});
