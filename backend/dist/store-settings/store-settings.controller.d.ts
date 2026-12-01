import { UpdateStoreSettingsDto } from './dto/update-store-settings.dto.js';
import { StoreSettingsService } from './store-settings.service.js';
export declare class StoreSettingsController {
    private readonly settings;
    constructor(settings: StoreSettingsService);
    getLogo(): Promise<{
        logoDataUrl: string | null;
    }>;
    updateLogo(input: UpdateStoreSettingsDto): Promise<{
        logoDataUrl: string;
    }>;
    removeLogo(): Promise<{
        logoDataUrl: null;
    }>;
}
