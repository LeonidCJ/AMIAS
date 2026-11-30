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

  it('sends IN_CUTTING, READY and COMPLETED dispatch notification emails with +2 day schedule', async () => {
    process.env.BREVO_API_KEY = 'xkeysib-test-key';
    process.env.MAIL_FROM_EMAIL = 'tienda@amias.com';
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 201,
      text: async () => '{"messageId":"456"}',
    });

    const service = new BrevoMailService();

    const approvedCustomSent = await service.sendOrderStatusEmail({
      to: 'custom@gmail.com',
      customerName: 'Lucía',
      orderNumber: '#ORD-0041',
      status: 'IN_CUTTING',
    });
    expect(approvedCustomSent).toBe(true);

    const readySent = await service.sendOrderStatusEmail({
      to: 'cliente@gmail.com',
      customerName: 'Carlos',
      orderNumber: '#ORD-0042',
      status: 'READY',
      isCatalogDirect: true,
      readyAt: '2026-11-30T04:53:00.000Z',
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

    const [, customOpts] = (global.fetch as jest.Mock).mock.calls[0];
    const customPayload = JSON.parse(customOpts.body);
    expect(customPayload.htmlContent).toContain('2 días después');

    const [, readyOpts] = (global.fetch as jest.Mock).mock.calls[1];
    const readyPayload = JSON.parse(readyOpts.body);
    expect(readyPayload.subject).toContain('Listo para el envío');
    expect(readyPayload.htmlContent).toContain('29/11/2026');
    expect(readyPayload.htmlContent).toContain('01/12/2026');
    expect(readyPayload.htmlContent).toContain('2 días después');
    expect(readyPayload.htmlContent).toContain('Lunes a Sábado de 9am a 7pm.');
    expect(readyPayload.htmlContent).not.toContain('domingos no trabajamos');

    const [, dispatchedOpts] = (global.fetch as jest.Mock).mock.calls[2];
    const dispatchedPayload = JSON.parse(dispatchedOpts.body);
    expect(dispatchedPayload.subject).toContain('En camino');
    expect(dispatchedPayload.subject).toContain('#ORD-0042');
    expect(dispatchedPayload.htmlContent).toContain('Av. Larco 450');
    expect(dispatchedPayload.htmlContent).toContain('Miraflores');
    expect(dispatchedPayload.htmlContent).toContain('Lunes a Sábado de 9am a 7pm.');
    expect(dispatchedPayload.htmlContent).not.toContain('domingos no trabajamos');
    expect(dispatchedPayload.textContent).toContain('Lunes a Sábado de 9am a 7pm.');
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
