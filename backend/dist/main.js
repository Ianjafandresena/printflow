import { ConfigService } from '@nestjs/config';
import { createApplication } from './application.js';
async function bootstrap() {
    const app = await createApplication();
    const config = app.get(ConfigService);
    const port = Number(config.get('PORT') ?? 4000);
    if (!Number.isInteger(port) || port < 1 || port > 65_535) {
        throw new Error('PORT must be a valid TCP port.');
    }
    await app.listen(port, '0.0.0.0');
}
void bootstrap().catch((error) => {
    console.error('API startup failed:', error);
    process.exitCode = 1;
});
//# sourceMappingURL=main.js.map