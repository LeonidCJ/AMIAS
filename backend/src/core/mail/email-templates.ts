import {
  computeEstimatedDeliveryAt,
  formatLimaDate,
  READY_TO_DELIVERY_DAYS,
} from '../../modules/orders/domain/delivery-schedule.util';

export interface WelcomeEmailTemplateInput {
  customerName: string;
  email: string;
  siteUrl: string;
}

export interface OrderEmailTemplateInput {
  customerName: string;
  orderNumber: string;
  status: string;
  reason?: string;
  isCatalogDirect?: boolean;
  readyAt?: Date | string | null;
  deliveryMode?: string | null;
  deliveryDistrict?: string | null;
  deliveryAddress?: string | null;
  deliveryReference?: string | null;
  recipientDni?: string | null;
  recipientFullName?: string | null;
  recipientPhone?: string | null;
  shalomAgencyAddress?: string | null;
  siteUrl: string;
}

export interface RenderedEmailContent {
  subject: string;
  htmlContent: string;
  textContent: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapAmiasLayout(params: {
  eyebrow: string;
  heading: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
}): string {
  const safeEyebrow = escapeHtml(params.eyebrow);
  const safeHeading = escapeHtml(params.heading);
  const safeCtaLabel = escapeHtml(params.ctaLabel);
  const safeCtaUrl = escapeHtml(params.ctaUrl);

  return `
  <div style="margin:0;padding:32px 16px;background-color:#f4f4f2;font-family:Arial,Helvetica,sans-serif;color:#121212;">
    <div style="max-width:560px;margin:0 auto;background-color:#ffffff;border:1px solid #e5e5e0;border-radius:16px;overflow:hidden;">
      <div style="background-color:#121212;padding:24px 28px;border-bottom:2px solid #C9A45C;">
        <div style="font-size:18px;font-weight:700;letter-spacing:0.18em;color:#ffffff;">AMIAS</div>
        <div style="font-size:11px;font-weight:600;letter-spacing:0.16em;color:#E6C987;margin-top:4px;">TEXTILE STUDIO LIMA</div>
      </div>
      <div style="padding:28px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#9A7634;margin-bottom:8px;">
          ${safeEyebrow}
        </div>
        <h1 style="font-size:20px;line-height:1.3;margin:0 0 16px 0;color:#121212;">
          ${safeHeading}
        </h1>
        <div style="font-size:14px;line-height:1.6;color:#333333;">
          ${params.bodyHtml}
        </div>
        <div style="margin-top:24px;">
          <a href="${safeCtaUrl}" style="display:inline-block;padding:12px 22px;background-color:#121212;color:#E6C987;text-decoration:none;border-radius:10px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">
            ${safeCtaLabel}
          </a>
        </div>
      </div>
      <div style="padding:16px 28px;background-color:#fafafa;border-top:1px solid #eeeeee;font-size:11px;color:#737373;">
        AMIAS Textile Studio · Lima, Perú · Mensaje automático de notificación
      </div>
    </div>
  </div>`;
}

export function buildWelcomeEmailTemplate(input: WelcomeEmailTemplateInput): RenderedEmailContent {
  const safeName = escapeHtml(input.customerName);
  const safeEmail = escapeHtml(input.email);
  const profileUrl = `${input.siteUrl.replace(/\/$/, '')}/catalog`;

  return {
    subject: 'Bienvenido a AMIAS Textile Studio — Tu cuenta fue creada',
    htmlContent: wrapAmiasLayout({
      eyebrow: 'Cuenta Registrada',
      heading: `Hola ${input.customerName}, ya eres parte de AMIAS`,
      bodyHtml: `
        <p style="margin:0 0 12px 0;">Tu cuenta quedó registrada correctamente con el correo <strong>${safeEmail}</strong>.</p>
        <p style="margin:0;">Desde ahora puedes explorar las cápsulas de concierto, guardar tu talla anatómica Boxy 240g, personalizar tu prenda DTF 300 DPI y seguir el avance en tiempo real desde tu perfil, ${safeName}.</p>
      `,
      ctaLabel: 'Explorar Catálogo',
      ctaUrl: profileUrl,
    }),
    textContent: `Hola ${input.customerName}, tu cuenta en AMIAS Textile Studio fue creada con el correo ${input.email}. Ingresa en ${profileUrl}`,
  };
}

export function buildOrderStatusEmailTemplate(
  input: OrderEmailTemplateInput,
): RenderedEmailContent | null {
  const safeName = escapeHtml(input.customerName);
  const safeOrder = escapeHtml(input.orderNumber);
  const profileUrl = `${input.siteUrl.replace(/\/$/, '')}/profile`;
  const isShalom = input.deliveryMode === 'SHALOM' || Boolean(input.shalomAgencyAddress?.trim());
  const scheduleText = 'Horario de entregas: Lunes a Sábado de 9am a 7pm.';
  const scheduleHtml =
    '<p style="margin:12px 0 0 0;font-size:12px;color:#525252;"><strong>Horario de entregas:</strong> Lunes a Sábado de 9am a 7pm.</p>';

  let deliveryLine = '';
  if (isShalom && input.shalomAgencyAddress?.trim()) {
    const recipientParts = [
      input.recipientFullName?.trim(),
      input.recipientDni ? `DNI ${input.recipientDni.trim()}` : null,
      input.recipientPhone?.trim() ? `Cel. ${input.recipientPhone.trim()}` : null,
    ].filter(Boolean);
    deliveryLine = `<p style="margin:12px 0 0 0;padding:12px;background-color:#f8f6f0;border:1px solid #e6d7b3;border-radius:8px;"><strong>Envío por Shalom (pago en destino):</strong> ${escapeHtml(input.shalomAgencyAddress.trim())}${recipientParts.length ? `<br/><span>Destinatario: ${escapeHtml(recipientParts.join(' · '))}</span>` : ''}</p>`;
  } else {
    const addressParts = [input.deliveryAddress?.trim(), input.deliveryDistrict?.trim()].filter(Boolean);
    if (addressParts.length > 0) {
      const refText = input.deliveryReference?.trim()
        ? `<br/><span>Ref.: ${escapeHtml(input.deliveryReference.trim())}</span>`
        : '';
      deliveryLine = `<p style="margin:12px 0 0 0;padding:12px;background-color:#f8f6f0;border:1px solid #e6d7b3;border-radius:8px;"><strong>Delivery Motorizado Lima:</strong> ${escapeHtml(addressParts.join(' — '))}${refText}</p>`;
    }
  }

  const readyDate = input.readyAt ? new Date(input.readyAt) : new Date();
  const safeReadyDate = Number.isNaN(readyDate.getTime()) ? new Date() : readyDate;
  const readyDateLabel = formatLimaDate(safeReadyDate);
  const estimatedDeliveryLabel = formatLimaDate(computeEstimatedDeliveryAt(safeReadyDate));
  const deliveryNoticeBox = (text: string) =>
    `<p style="margin:12px 0 0 0;padding:12px;background-color:#f8f6f0;border:1px solid #e6d7b3;border-radius:8px;">${text}</p>`;

  if (input.status === 'IN_CUTTING') {
    return {
      subject: `Pago aprobado · Pedido ${input.orderNumber} en producción`,
      htmlContent: wrapAmiasLayout({
        eyebrow: 'Taller AMIAS · Pedido Aprobado',
        heading: `Tu pedido ${input.orderNumber} entró a producción`,
        bodyHtml: `
          <p style="margin:0;">Hola ${safeName}, aprobamos tu comprobante de pago y tu prenda personalizada <strong>${safeOrder}</strong> ya pasó a mesa de corte y confección.</p>
          ${deliveryNoticeBox(`<strong>Plazo de entrega (${READY_TO_DELIVERY_DAYS} días):</strong> Cuando tu pedido quede <strong>Listo para el envío</strong>, se entregará <strong>2 días después</strong> en nuestro horario de entregas.`)}
          ${scheduleHtml}
        `,
        ctaLabel: 'Seguir Mi Pedido',
        ctaUrl: profileUrl,
      }),
      textContent: `Hola ${input.customerName}, aprobamos tu pago y tu pedido personalizado ${input.orderNumber} pasó a mesa de corte. Cuando quede listo para el envío, se entregará 2 días después. ${scheduleText} Revisa el estado en ${profileUrl}`,
    };
  }

  if (input.status === 'READY') {
    const readyLead = input.isCatalogDirect
      ? `Hola ${safeName}, aprobamos tu comprobante de pago y tu prenda de catálogo del pedido <strong>${safeOrder}</strong> quedó <strong>lista para el envío</strong> el <strong>${escapeHtml(readyDateLabel)}</strong>.`
      : `Hola ${safeName}, tu prenda personalizada del pedido <strong>${safeOrder}</strong> terminó confección, estampado térmico DTF y control de calidad el <strong>${escapeHtml(readyDateLabel)}</strong>.`;
    return {
      subject: input.isCatalogDirect
        ? `Pedido ${input.orderNumber} aprobado · Listo para el envío`
        : `Tu pedido ${input.orderNumber} está listo para el envío`,
      htmlContent: wrapAmiasLayout({
        eyebrow: input.isCatalogDirect ? 'Pago Aprobado · Listo para Envío' : 'Control de Calidad Completado',
        heading: input.isCatalogDirect
          ? `Tu pedido ${input.orderNumber} fue aprobado y está listo para envío`
          : `Tu pedido ${input.orderNumber} está listo para el envío`,
        bodyHtml: `
          <p style="margin:0;">${readyLead}</p>
          ${deliveryNoticeBox(`<strong>Entrega programada:</strong> Tu pedido se entregará <strong>2 días después</strong> de quedar listo para el envío (fecha estimada de entrega: <strong>${escapeHtml(estimatedDeliveryLabel)}</strong>).`)}
          ${deliveryLine}
          ${scheduleHtml}
        `,
        ctaLabel: 'Ver Estado del Pedido',
        ctaUrl: profileUrl,
      }),
      textContent: `Hola ${input.customerName}, tu pedido ${input.orderNumber} quedó listo para el envío el ${readyDateLabel}. Se entregará 2 días después (fecha estimada: ${estimatedDeliveryLabel}). ${scheduleText} Detalles en ${profileUrl}`,
    };
  }

  if (input.status === 'COMPLETED') {
    return {
      subject: `En camino · Tu pedido ${input.orderNumber} está listo para entrega o recojo`,
      htmlContent: wrapAmiasLayout({
        eyebrow: 'Despacho Confirmado',
        heading: `Tu pedido ${input.orderNumber} salió en camino`,
        bodyHtml: `
          <p style="margin:0;">Hola ${safeName}, tu pedido <strong>${safeOrder}</strong> ya salió de nuestro taller y está en camino / disponible para que lo recibas o recojas según lo coordinado.</p>
          ${deliveryLine}
          ${scheduleHtml}
        `,
        ctaLabel: 'Ver Mis Pedidos',
        ctaUrl: profileUrl,
      }),
      textContent: `Hola ${input.customerName}, tu pedido ${input.orderNumber} ya salió de taller y está en camino para entrega o recojo. ${scheduleText} Detalles en ${profileUrl}`,
    };
  }

  if (input.status === 'CANCELLED' && input.reason) {
    const safeReason = escapeHtml(input.reason);
    return {
      subject: `Actualización sobre tu pedido ${input.orderNumber}`,
      htmlContent: wrapAmiasLayout({
        eyebrow: 'Aviso del Taller',
        heading: `Tu pedido ${input.orderNumber} fue cancelado u observado`,
        bodyHtml: `<p style="margin:0 0 12px 0;">Hola ${safeName}, tu pedido <strong>${safeOrder}</strong> registra la siguiente observación:</p><p style="margin:0;padding:12px;background-color:#fef2f2;border:1px solid #fecaca;border-radius:8px;color:#991b1b;">${safeReason}</p>`,
        ctaLabel: 'Revisar en Mi Perfil',
        ctaUrl: profileUrl,
      }),
      textContent: `Hola ${input.customerName}, tu pedido ${input.orderNumber} fue observado o cancelado. Motivo: ${input.reason}. Revisa tu perfil en ${profileUrl}`,
    };
  }

  return null;
}
