import { Injectable, Logger } from '@nestjs/common';
import {
  buildOrderStatusEmailTemplate,
  buildWelcomeEmailTemplate,
  OrderEmailTemplateInput,
  RenderedEmailContent,
} from './email-templates';

const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

@Injectable()
export class BrevoMailService {
  private readonly logger = new Logger(BrevoMailService.name);

  private getConfig() {
    const apiKey = process.env.BREVO_API_KEY?.trim() || '';
    const senderEmail = process.env.MAIL_FROM_EMAIL?.trim() || '';
    const senderName = process.env.MAIL_FROM_NAME?.trim() || 'AMIAS Textile Studio';
    const siteUrl = process.env.FRONTEND_PUBLIC_URL?.trim() || 'https://amias-chi.vercel.app';
    return { apiKey, senderEmail, senderName, siteUrl };
  }

  isConfigured(): boolean {
    const { apiKey, senderEmail } = this.getConfig();
    return Boolean(apiKey && senderEmail);
  }

  private async sendEmail(
    toEmail: string,
    toName: string,
    content: RenderedEmailContent,
  ): Promise<boolean> {
    const { apiKey, senderEmail, senderName } = this.getConfig();
    if (!apiKey || !senderEmail) {
      this.logger.warn(
        `Brevo email skipped for '${toEmail}' (${content.subject}): BREVO_API_KEY or MAIL_FROM_EMAIL missing.`,
      );
      return false;
    }

    try {
      const response = await fetch(BREVO_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'api-key': apiKey,
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          to: [{ email: toEmail, name: toName || toEmail }],
          subject: content.subject,
          htmlContent: content.htmlContent,
          textContent: content.textContent,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok) {
        const body = await response.text().catch(() => '');
        this.logger.error(
          `Brevo rejected email to '${toEmail}' with HTTP ${response.status}: ${body.slice(0, 300)}`,
        );
        return false;
      }

      this.logger.log(`Email sent via Brevo to '${toEmail}' (${content.subject})`);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed sending Brevo email to '${toEmail}': ${message}`);
      return false;
    }
  }

  async sendWelcomeEmail(params: { to: string; customerName?: string }): Promise<boolean> {
    const cleanEmail = params.to?.trim();
    if (!cleanEmail) return false;

    const { siteUrl } = this.getConfig();
    const displayName = params.customerName?.trim() || cleanEmail.split('@')[0];
    const rendered = buildWelcomeEmailTemplate({
      customerName: displayName,
      email: cleanEmail,
      siteUrl,
    });
    return this.sendEmail(cleanEmail, displayName, rendered);
  }

  async sendOrderStatusEmail(
    params: Omit<OrderEmailTemplateInput, 'siteUrl'> & { to: string },
  ): Promise<boolean> {
    const cleanEmail = params.to?.trim();
    if (!cleanEmail) return false;

    const { siteUrl } = this.getConfig();
    const rendered = buildOrderStatusEmailTemplate({
      ...params,
      siteUrl,
    });
    if (!rendered) return false;

    return this.sendEmail(cleanEmail, params.customerName, rendered);
  }
}
