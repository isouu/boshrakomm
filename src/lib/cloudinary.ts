import { v2 as cloudinary } from 'cloudinary';

const ALLOWED_FOLDERS = new Set(['boshrakom/products', 'boshrakom/categories', 'boshrakom/hero']);

function readCloudinaryCreds() {
  const cloudName = process.env['CLOUDINARY_CLOUD_NAME']?.trim() || '';
  const apiKey = process.env['CLOUDINARY_API_KEY']?.trim() || '';
  const apiSecret = process.env['CLOUDINARY_API_SECRET']?.trim() || '';
  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryConfigured(): boolean {
  const { cloudName, apiKey, apiSecret } = readCloudinaryCreds();
  return Boolean(cloudName && apiKey && apiSecret);
}

export function getMissingCloudinaryVars(): string[] {
  const { cloudName, apiKey, apiSecret } = readCloudinaryCreds();
  const missing: string[] = [];
  if (!cloudName) missing.push('CLOUDINARY_CLOUD_NAME');
  if (!apiKey) missing.push('CLOUDINARY_API_KEY');
  if (!apiSecret) missing.push('CLOUDINARY_API_SECRET');
  return missing;
}

function configureCloudinaryClient(): void {
  const { cloudName, apiKey, apiSecret } = readCloudinaryCreds();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('CLOUDINARY_NOT_CONFIGURED');
  }
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export function extractSafeCloudinaryError(error: unknown): string {
  const raw =
    error && typeof error === 'object' && 'error' in error && error.error && typeof error.error === 'object' && 'message' in error.error
      ? String((error.error as { message?: unknown }).message ?? '')
      : error instanceof Error
      ? error.message
      : 'Unknown Cloudinary error';

  const { apiSecret, apiKey } = readCloudinaryCreds();
  let sanitized = raw;
  if (apiSecret) sanitized = sanitized.replaceAll(apiSecret, '[REDACTED]');
  if (apiKey) sanitized = sanitized.replaceAll(apiKey, '[REDACTED]');
  return sanitized.slice(0, 200);
}

export async function verifyCloudinaryConnection(): Promise<{ ok: boolean; error?: string }> {
  try {
    configureCloudinaryClient();
    await cloudinary.api.ping();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: extractSafeCloudinaryError(error) };
  }
}

export async function uploadImageToCloudinary(
  dataUrl: string,
  folder: 'boshrakom/products' | 'boshrakom/categories' | 'boshrakom/hero' = 'boshrakom/products'
): Promise<{ url: string; publicId: string }> {
  configureCloudinaryClient();

  if (!ALLOWED_FOLDERS.has(folder)) {
    throw new Error('INVALID_FOLDER');
  }

  const result = await cloudinary.uploader.upload(dataUrl, {
    folder,
    resource_type: 'image',
    unique_filename: true,
    overwrite: false,
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  });

  if (
    !result ||
    typeof result.secure_url !== 'string' ||
    !result.secure_url.startsWith('https://') ||
    typeof result.public_id !== 'string' ||
    !result.public_id.trim()
  ) {
    throw new Error('CLOUDINARY_INVALID_RESPONSE');
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
}

export async function uploadWebpBufferToCloudinary(
  webpBuffer: Buffer,
  filename: string,
  folder: 'boshrakom/products' | 'boshrakom/categories' | 'boshrakom/hero' = 'boshrakom/products'
): Promise<{ url: string; publicId: string }> {
  configureCloudinaryClient();

  if (!ALLOWED_FOLDERS.has(folder)) {
    throw new Error('INVALID_FOLDER');
  }

  const publicIdBase = filename.replace(/\.webp$/i, '');

  const result = await new Promise<{ secure_url?: string; public_id?: string }>(
    (resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          public_id: publicIdBase,
          resource_type: 'image',
          format: 'webp',
          unique_filename: false,
          overwrite: false,
        },
        (error, uploadResult) => {
          if (error) {
            reject(error);
            return;
          }
          resolve(uploadResult ?? {});
        }
      );
      stream.end(webpBuffer);
    }
  );

  if (
    !result ||
    typeof result.secure_url !== 'string' ||
    !result.secure_url.startsWith('https://') ||
    typeof result.public_id !== 'string' ||
    !result.public_id.trim()
  ) {
    throw new Error('CLOUDINARY_INVALID_RESPONSE');
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
}
