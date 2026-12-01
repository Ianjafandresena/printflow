import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { validateImageDataUrl } from '../common/utils/image-data-url.js';
import { UpdateStoreSettingsDto } from './dto/update-store-settings.dto.js';
import { StoreSettings } from './entities/store-settings.entity.js';

const SETTINGS_ID = 'store';
const MAX_LOGO_BYTES = 1024 * 1024;

@Injectable()
export class StoreSettingsService {
  constructor(
    @InjectRepository(StoreSettings)
    private readonly settings: Repository<StoreSettings>,
  ) {}

  async getLogo(): Promise<{ logoDataUrl: string | null }> {
    const settings = await this.settings.findOneBy({ id: SETTINGS_ID });
    return { logoDataUrl: settings?.logoDataUrl ?? null };
  }

  async updateLogo(
    input: UpdateStoreSettingsDto,
  ): Promise<{ logoDataUrl: string }> {
    validateImageDataUrl(
      input.logoDataUrl,
      MAX_LOGO_BYTES,
      'Le logo doit être une image PNG, JPEG ou WebP valide de 1 Mo maximum.',
    );

    await this.settings.upsert(
      { id: SETTINGS_ID, logoDataUrl: input.logoDataUrl },
      ['id'],
    );
    return { logoDataUrl: input.logoDataUrl };
  }

  async removeLogo(): Promise<{ logoDataUrl: null }> {
    await this.settings.delete({ id: SETTINGS_ID });
    return { logoDataUrl: null };
  }
}
