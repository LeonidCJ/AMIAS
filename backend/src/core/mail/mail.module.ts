import { Global, Module } from '@nestjs/common';
import { BrevoMailService } from './brevo-mail.service';

@Global()
@Module({
  providers: [BrevoMailService],
  exports: [BrevoMailService],
})
export class MailModule {}
