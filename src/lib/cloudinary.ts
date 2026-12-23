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

export function extractCloudinaryPublicId(imageUrl: string): string | null {
  const trimmed = typeof imageUrl === 'string' ? imageUrl.trim() : '';
  if (!trimmed || !trimmed.startsWith('https://')) return null;
  if (trimmed.includes('..') || /%2e/i.test(trimmed)) return null;

  const { cloudName } = readCloudinaryCreds();
  if (!cloudName) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' || parsed.hostname !== 'res.cloudinary.com') {
    return null;
  }

  const uploadPrefix = `/${cloudName}/image/upload/`;
  if (!parsed.pathname.startsWith(uploadPrefix)) {
    return null;
  }

  const restPath = parsed.pathname.slice(uploadPrefix.length);
  if (!restPath) return null;

  const rawSegments = restPath.split('/').filter(Boolean);
  if (rawSegments.some((seg) => seg === '.' || seg === '..')) {
    return null;
  }

  // Locate optional version segment (v123456...) or our app folder prefix
  const versionIdx = rawSegments.findIndex((seg) => /^v\d+$/.test(seg));
  let publicSegments: string[];
  if (versionIdx >= 0 && versionIdx + 1 < rawSegments.length) {
    publicSegments = rawSegments.slice(versionIdx + 1);
  } else {
    const boshrakomIdx = rawSegments.indexOf('boshrakom');
    if (boshrakomIdx >= 0) {
      publicSegments = rawSegments.slice(boshrakomIdx);
    } else {
      // Fallback: drop leading transformation segments (contain ',' or match param_val patterns before asset path)
      let startIdx = 0;
      while (
        startIdx < rawSegments.length - 1 &&
        (rawSegments[startIdx].includes(',') || /^[a-z]{1,3}_[^/]+$/.test(rawSegments[startIdx]))
      ) {
        startIdx += 1;
      }
      publicSegments = rawSegments.slice(startIdx);
    }
  }

  if (publicSegments.length === 0) return null;

  let joined: string;
  try {
    joined = decodeURIComponent(publicSegments.join('/'));
  } catch {
    return null;
  }

  // Strip trailing image extension (.webp, .jpg, .jpeg, .png, .gif, .avif, etc.)
  const publicId = joined.replace(/\.[a-z0-9]{2,5}$/i, '').trim();
  if (!publicId || publicId.includes('..') || !/^[a-zA-Z0-9/_-]+$/.test(publicId)) {
    return null;
  }

  return publicId;
}

export async function deleteCloudinaryAssets(publicIds: string[]): Promise<{
  deleted: string[];
  notFound: string[];
  failed: Array<{ publicId: string; error: string }>;
}> {
  configureCloudinaryClient();

  const uniqueIds = Array.from(
    new Set(
      publicIds
        .map((id) => id.trim())
        .filter((id) => id && !id.includes('..') && /^[a-zA-Z0-9/_-]+$/.test(id))
    )
  );

  const deleted: string[] = [];
  const notFound: string[] = [];
  const failed: Array<{ publicId: string; error: string }> = [];

  for (const publicId of uniqueIds) {
    try {
      const res = (await cloudinary.uploader.destroy(publicId, {
        resource_type: 'image',
        invalidate: true,
      })) as { result?: string } | undefined;

      if (res?.result === 'ok') {
        deleted.push(publicId);
      } else if (res?.result === 'not found') {
        notFound.push(publicId);
      } else {
        failed.push({
          publicId,
          error: `Unexpected Cloudinary destroy result: ${res?.result ?? 'empty'}`,
        });
      }
    } catch (error) {
      failed.push({
        publicId,
        error: extractSafeCloudinaryError(error),
      });
    }
  }

  return { deleted, notFound, failed };
}

