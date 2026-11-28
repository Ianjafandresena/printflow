import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';

@Injectable()
export class PasswordResetMailerService {
  private readonly transporter: Transporter | null;
  private readonly from: string | null;
  private readonly frontendOrigin: string;

  constructor(config: ConfigService) {
    const host = config.get<string>('SMTP_HOST')?.trim();
    const portValue = config.get<string>('SMTP_PORT');
    const port = portValue ? Number(portValue) : NaN;
    const user = config.get<string>('SMTP_USER');
    const password = config.get<string>('SMTP_PASSWORD');
    const from = config.get<string>('SMTP_FROM')?.trim();
    const secure = config.get<string>('SMTP_SECURE') === 'true';
    const isConfigured =
      !!host &&
      Number.isInteger(port) &&
      port > 0 &&
      port <= 65_535 &&
      !!user &&
      !!password &&
      !!from;

    if (isConfigured) {
      this.transporter = nodemailer.createTransport({
          host,
          port,
          secure,
          requireTLS: !secure,
          auth: { user, pass: password },
        });
      this.from = from;
    } else {
      this.transporter = null;
      this.from = null;
    }
    this.frontendOrigin =
      config.get<string>('PUBLIC_APP_URL')?.trim() ||
      config.getOrThrow<string>('FRONTEND_ORIGIN').split(',')[0].trim();
  }

  get isConfigured(): boolean {
    return this.transporter !== null && this.from !== null;
  }

  async sendResetLink(email: string, token: string): Promise<void> {
    if (!this.transporter || !this.from) {
      throw new ServiceUnavailableException(
        'Le service de récupération par e-mail n’est pas configuré.',
      );
    }

    const resetUrl = new URL(
      '/reinitialiser-mot-de-passe',
      this.frontendOrigin,
    );
    resetUrl.hash = new URLSearchParams({ token }).toString();
    const link = resetUrl.toString();
    const safeLink = escapeHtml(link);

    await this.transporter.sendMail({
      from: this.from,
      to: email,
      subject: 'Réinitialisation de votre mot de passe PrintFlow',
      text: [
        'Une demande de réinitialisation du mot de passe a été effectuée.',
        `Utilisez ce lien dans les 30 minutes : ${link}`,
        'Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.',
      ].join('\n\n'),
      html: `<p>Une demande de réinitialisation du mot de passe a été effectuée.</p><p><a href="${safeLink}">Choisir un nouveau mot de passe</a></p><p>Ce lien expire dans 30 minutes. Ignorez cet e-mail si vous n’êtes pas à l’origine de cette demande.</p>`,
    });
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
