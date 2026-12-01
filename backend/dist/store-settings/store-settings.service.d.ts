import { Repository } from 'typeorm';
import { UpdateStoreSettingsDto } from './dto/update-store-settings.dto.js';
import { StoreSettings } from './entities/store-settings.entity.js';
export declare class StoreSettingsService {
    private readonly settings;
    constructor(settings: Repository<StoreSettings>);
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
