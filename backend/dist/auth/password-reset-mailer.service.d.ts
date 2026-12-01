import { ConfigService } from '@nestjs/config';
export declare class PasswordResetMailerService {
    private readonly transporter;
    private readonly from;
    private readonly frontendOrigin;
    constructor(config: ConfigService);
    get isConfigured(): boolean;
    sendResetLink(email: string, token: string): Promise<void>;
}
