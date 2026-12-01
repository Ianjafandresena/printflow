import { BadRequestException } from '@nestjs/common';
export function validateImageDataUrl(imageDataUrl, maximumBytes, errorMessage) {
    const separator = imageDataUrl.indexOf(',');
    if (separator < 0)
        throw new BadRequestException(errorMessage);
    const metadata = imageDataUrl.slice(0, separator);
    const base64 = imageDataUrl.slice(separator + 1);
    const bytes = Buffer.from(base64, 'base64');
    const isValidBase64 = bytes.length > 0 && bytes.toString('base64') === base64;
    const hasValidSignature = (metadata === 'data:image/png;base64' &&
        bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
        (metadata === 'data:image/jpeg;base64' &&
            bytes[0] === 0xff &&
            bytes[1] === 0xd8 &&
            bytes[2] === 0xff) ||
        (metadata === 'data:image/webp;base64' &&
            bytes.toString('ascii', 0, 4) === 'RIFF' &&
            bytes.toString('ascii', 8, 12) === 'WEBP');
    if (!isValidBase64 ||
        bytes.length > maximumBytes ||
        !hasValidSignature) {
        throw new BadRequestException(errorMessage);
    }
}
//# sourceMappingURL=image-data-url.js.map