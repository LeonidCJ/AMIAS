import { BrevoMailService } from './brevo-mail.service';

describe('BrevoMailService', () => {
  const originalEnv = process.env;
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env = { ...originalEnv };
    global.fetch = jest.fn() as unknown as typeof fetch;
  });

  afterEach(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('skips sending gracefully when BREVO_API_KEY or MAIL_FROM_EMAIL is absent', async () => {
    delete process.env.BREVO_API_KEY;
    delete process.env.MAIL_FROM_EMAIL;
    const service = new BrevoMailService();

    const sent = await service.sendWelcomeEmail({
      to: 'cliente@amias.com',
      customerName: 'Leonid',
    });

    expect(sent).toBe(false);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('sends welcome email via Brevo HTTPS API with escaped HTML', async () => {
    process.env.BREVO_API_KEY = 'xkeysib-test-key';
    process.env.MAIL_FROM_EMAIL = 'tienda@amias.com';
    process.env.MAIL_FROM_NAME = 'AMIAS Studio';
    process.env.FRONTEND_PUBLIC_URL = 'https://amias-chi.vercel.app';
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 201,
      text: async () => '{"messageId":"123"}',
    });

    const service = new BrevoMailService();
    const sent = await service.sendWelcomeEmail({
      to: 'nuevo@cliente.com',
      customerName: 'Ana <VIP>',
    });

    expect(sent).toBe(true);
    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [url, options] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe('https://api.brevo.com/v3/smtp/email');
    expect(options.headers['api-key']).toBe('xkeysib-test-key');
    const payload = JSON.parse(options.body);
    expect(payload.sender).toEqual({ name: 'AMIAS Studio', email: 'tienda@amias.com' });
    expect(payload.to).toEqual([{ email: 'nuevo@cliente.com', name: 'Ana <VIP>' }]);
    expect(payload.subject).toContain('Bienvenido');
    expect(payload.htmlContent).toContain('Ana &lt;VIP&gt;');
    expect(payload.htmlContent).not.toContain('Ana <VIP>');
  });

  it('sends READY and COMPLETED dispatch notification emails cleanly', async () => {
    process.env.BREVO_API_KEY = 'xkeysib-test-key';
    process.env.MAIL_FROM_EMAIL = 'tienda@amias.com';
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 201,
      text: async () => '{"messageId":"456"}',
    });

    const service = new BrevoMailService();

    const readySent = await service.sendOrderStatusEmail({
      to: 'cliente@gmail.com',
      customerName: 'Carlos',
      orderNumber: '#ORD-0042',
      status: 'READY',
    });
    expect(readySent).toBe(true);

    const dispatchedSent = await service.sendOrderStatusEmail({
      to: 'cliente@gmail.com',
      customerName: 'Carlos',
      orderNumber: '#ORD-0042',
      status: 'COMPLETED',
      deliveryDistrict: 'Miraflores',
      deliveryAddress: 'Av. Larco 450',
    });
    expect(dispatchedSent).toBe(true);

    const [, firstOpts] = (global.fetch as jest.Mock).mock.calls[0];
    const firstPayload = JSON.parse(firstOpts.body);
    expect(firstPayload.htmlContent).toContain('Lunes a Sábado de 9am a 7pm.');
    expect(firstPayload.htmlContent).not.toContain('domingos no trabajamos');

    const [, secondOpts] = (global.fetch as jest.Mock).mock.calls[1];
    const secondPayload = JSON.parse(secondOpts.body);
    expect(secondPayload.subject).toContain('En camino');
    expect(secondPayload.subject).toContain('#ORD-0042');
    expect(secondPayload.htmlContent).toContain('Av. Larco 450');
    expect(secondPayload.htmlContent).toContain('Miraflores');
    expect(secondPayload.htmlContent).toContain('Lunes a Sábado de 9am a 7pm.');
    expect(secondPayload.htmlContent).not.toContain('domingos no trabajamos');
    expect(secondPayload.textContent).toContain('Lunes a Sábado de 9am a 7pm.');
  });

  it('returns false without throwing when Brevo rejects or network fails', async () => {
    process.env.BREVO_API_KEY = 'xkeysib-test-key';
    process.env.MAIL_FROM_EMAIL = 'tienda@amias.com';
    (global.fetch as jest.Mock).mockRejectedValue(new Error('network timeout'));

    const service = new BrevoMailService();
    const sent = await service.sendWelcomeEmail({ to: 'a@b.com', customerName: 'Test' });

    expect(sent).toBe(false);
  });
});
