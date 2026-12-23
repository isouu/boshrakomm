import crypto from 'node:crypto';
import type { Metadata, OutputInfo } from 'sharp';

export const MAX_IMAGE_UPLOAD_BYTES = 7 * 1024 * 1024; // 7 MB
const MAX_INPUT_PIXELS = 50_000_000; // Guard against decompression bombs
const ALLOWED_INPUT_FORMATS = new Set(['jpeg', 'png', 'webp', 'gif', 'avif', 'tiff', 'heif']);
const ALLOWED_FOLDERS = new Set(['boshrakom/products', 'boshrakom/categories', 'boshrakom/hero']);

export interface ConvertedWebpImage {
  buffer: Buffer;
  filename: string; // e.g. "uuid.webp"
  objectKey: string; // e.g. "boshrakom/products/uuid.webp"
  contentType: 'image/webp';
  width: number;
  height: number;
  originalFormat: string;
  originalBytes: number;
  webpBytes: number;
}

const DATA_URL_PREFIX_RE = /^data:[^;,]+;base64,/i;

function hasKnownImageMagicBytes(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return true;
  }
  // GIF: GIF87a / GIF89a
  const head6 = buf.subarray(0, 6).toString('ascii');
  if (head6 === 'GIF87a' || head6 === 'GIF89a') return true;
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true;
  }
  // TIFF: II*\0 or MM\0*
  if (
    (buf[0] === 0x49 && buf[1] === 0x49 && buf[2] === 0x2a && buf[3] === 0x00) ||
    (buf[0] === 0x4d && buf[1] === 0x4d && buf[2] === 0x00 && buf[3] === 0x2a)
  ) {
    return true;
  }
  // ISO BMFF (AVIF / HEIC / HEIF): bytes 4..7 == 'ftyp'
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('ascii').toLowerCase();
    if (['avif', 'avis', 'heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1'].includes(brand)) {
      return true;
    }
  }
  return false;
}

export async function convertImageDataUrlToWebp(
  dataUrl: string,
  folder: 'boshrakom/products' | 'boshrakom/categories' | 'boshrakom/hero' = 'boshrakom/products'
): Promise<ConvertedWebpImage> {
  if (!ALLOWED_FOLDERS.has(folder)) {
    throw new Error('INVALID_FOLDER');
  }
  if (typeof dataUrl !== 'string' || !DATA_URL_PREFIX_RE.test(dataUrl.trim())) {
    throw new Error('INVALID_IMAGE_FORMAT');
  }

  const base64Part = dataUrl.trim().replace(DATA_URL_PREFIX_RE, '').replace(/\s+/g, '');
  if (!base64Part || !/^[A-Za-z0-9+/=]+$/.test(base64Part)) {
    throw new Error('INVALID_IMAGE_FORMAT');
  }

  const inputBuffer = Buffer.from(base64Part, 'base64');
  if (inputBuffer.length === 0) {
    throw new Error('INVALID_IMAGE_CONTENT');
  }
  if (inputBuffer.length > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error('IMAGE_TOO_LARGE');
  }

  // Verify actual binary signature (never trust file extension or MIME type header)
  if (!hasKnownImageMagicBytes(inputBuffer)) {
    throw new Error('INVALID_IMAGE_CONTENT');
  }

  let sharp: (typeof import('sharp'))['default'];
  try {
    const mod = await import('sharp');
    sharp = mod.default;
  } catch {
    throw new Error('SHARP_UNAVAILABLE');
  }

  let metadata: Metadata;
  try {
    metadata = await sharp(inputBuffer, { limitInputPixels: MAX_INPUT_PIXELS }).metadata();
  } catch {
    throw new Error('CORRUPTED_IMAGE');
  }

  const originalFormat = (metadata.format || '').toLowerCase();
  if (!ALLOWED_INPUT_FORMATS.has(originalFormat)) {
    throw new Error('UNSUPPORTED_IMAGE_FORMAT');
  }
  if (!metadata.width || !metadata.height || metadata.width < 1 || metadata.height < 1) {
    throw new Error('CORRUPTED_IMAGE');
  }

  // Convert to optimized WebP while preserving exact original dimensions & aspect ratio
  // (auto-orient EXIF rotation, strip extraneous metadata for privacy and size savings)
  let webpResult: { data: Buffer; info: OutputInfo };
  try {
    webpResult = await sharp(inputBuffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
      animated: originalFormat === 'gif' || originalFormat === 'webp',
    })
      .rotate()
      .webp({
        quality: 82,
        effort: 4,
        smartSubsample: true,
      })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw new Error('WEBP_CONVERSION_FAILED');
  }

  const filename = `${crypto.randomUUID()}.webp`;
  const objectKey = `${folder}/${filename}`;

  return {
    buffer: webpResult.data,
    filename,
    objectKey,
    contentType: 'image/webp',
    width: webpResult.info.width,
    height: webpResult.info.height,
    originalFormat,
    originalBytes: inputBuffer.length,
    webpBytes: webpResult.data.length,
  };
}
