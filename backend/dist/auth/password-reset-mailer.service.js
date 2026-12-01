var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, ServiceUnavailableException, } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';
let PasswordResetMailerService = class PasswordResetMailerService {
    transporter;
    from;
    frontendOrigin;
    constructor(config) {
        const host = config.get('SMTP_HOST')?.trim();
        const portValue = config.get('SMTP_PORT');
        const port = portValue ? Number(portValue) : NaN;
        const user = config.get('SMTP_USER');
        const password = config.get('SMTP_PASSWORD');
        const from = config.get('SMTP_FROM')?.trim();
        const secure = config.get('SMTP_SECURE') === 'true';
        const isConfigured = !!host &&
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
        }
        else {
            this.transporter = null;
            this.from = null;
        }
        this.frontendOrigin =
            config.get('PUBLIC_APP_URL')?.trim() ||
                config.getOrThrow('FRONTEND_ORIGIN').split(',')[0].trim();
    }
    get isConfigured() {
        return this.transporter !== null && this.from !== null;
    }
    async sendResetLink(email, token) {
        if (!this.transporter || !this.from) {
            throw new ServiceUnavailableException('Le service de récupération par e-mail n’est pas configuré.');
        }
        const resetUrl = new URL('/reinitialiser-mot-de-passe', this.frontendOrigin);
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
};
PasswordResetMailerService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], PasswordResetMailerService);
export { PasswordResetMailerService };
function escapeHtml(value) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('"', '&quot;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;');
}
//# sourceMappingURL=password-reset-mailer.service.js.map