import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
    const separator = input.logoDataUrl.indexOf(',');
    const metadata = input.logoDataUrl.slice(0, separator);
    const base64 = input.logoDataUrl.slice(separator + 1);
    const bytes = Buffer.from(base64, 'base64');
    const isValidBase64 =
      bytes.length > 0 && bytes.toString('base64') === base64;
    const matchesImageType =
      (metadata === 'data:image/png;base64' &&
        bytes.subarray(0, 8).equals(
          Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        )) ||
      (metadata === 'data:image/jpeg;base64' &&
        bytes[0] === 0xff &&
        bytes[1] === 0xd8 &&
        bytes[2] === 0xff) ||
      (metadata === 'data:image/webp;base64' &&
        bytes.toString('ascii', 0, 4) === 'RIFF' &&
        bytes.toString('ascii', 8, 12) === 'WEBP');

    if (
      !isValidBase64 ||
      bytes.length > MAX_LOGO_BYTES ||
      !matchesImageType
    ) {
      throw new BadRequestException(
        'Le logo doit être une image PNG, JPEG ou WebP valide de 1 Mo maximum.',
      );
    }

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
