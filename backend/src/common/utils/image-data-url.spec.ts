import { BadRequestException } from '@nestjs/common';
import { validateImageDataUrl } from './image-data-url.js';

describe('validateImageDataUrl', () => {
  it('accepts a PNG with a matching signature', () => {
    const png = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);

    expect(() =>
      validateImageDataUrl(
        `data:image/png;base64,${png.toString('base64')}`,
        1024,
        'invalid image',
      ),
    ).not.toThrow();
  });

  it('rejects spoofed signatures and images larger than the limit', () => {
    const spoofedImage = `data:image/png;base64,${Buffer.from('not an image').toString('base64')}`;
    const largeImage = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      Buffer.alloc(1024),
    ]);

    expect(() =>
      validateImageDataUrl(spoofedImage, 1024, 'invalid image'),
    ).toThrow(BadRequestException);
    expect(() =>
      validateImageDataUrl(
        `data:image/png;base64,${largeImage.toString('base64')}`,
        1024,
        'invalid image',
      ),
    ).toThrow(BadRequestException);
  });
});
