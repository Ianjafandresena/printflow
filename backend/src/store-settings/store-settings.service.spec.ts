import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { StoreSettings } from './entities/store-settings.entity.js';
import { StoreSettingsService } from './store-settings.service.js';

describe('StoreSettingsService', () => {
  let service: StoreSettingsService;
  const settings = {
    delete: vi.fn(),
    findOneBy: vi.fn(),
    upsert: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StoreSettingsService,
        { provide: getRepositoryToken(StoreSettings), useValue: settings },
      ],
    }).compile();
    service = module.get(StoreSettingsService);
  });

  it('returns the saved logo or null when none exists', async () => {
    settings.findOneBy.mockResolvedValue(null);
    await expect(service.getLogo()).resolves.toEqual({ logoDataUrl: null });
  });

  it('accepts and persists an image with a matching PNG signature', async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const logoDataUrl = `data:image/png;base64,${png.toString('base64')}`;

    await expect(service.updateLogo({ logoDataUrl })).resolves.toEqual({
      logoDataUrl,
    });
    expect(settings.upsert).toHaveBeenCalledWith(
      { id: 'store', logoDataUrl },
      ['id'],
    );
  });

  it('rejects spoofed image MIME types', async () => {
    const logoDataUrl = `data:image/png;base64,${Buffer.from('not an image').toString('base64')}`;

    await expect(service.updateLogo({ logoDataUrl })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(settings.upsert).not.toHaveBeenCalled();
  });

  it('removes the stored logo', async () => {
    await expect(service.removeLogo()).resolves.toEqual({ logoDataUrl: null });
    expect(settings.delete).toHaveBeenCalledWith({ id: 'store' });
  });
});
