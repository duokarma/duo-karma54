import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  applyCors,
  checkDistributedRateLimit,
  getClientIp,
  isAuthorizedAdmin,
  isPayloadTooLarge,
  verifySupabaseAuth,
} from './_security';

function getR2Client(): { client: S3Client; bucket: string; publicUrl: string } | null {
  const accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID || '';
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || '';
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || '';
  const bucket = process.env.CLOUDFLARE_R2_BUCKET_NAME || 'duokarma-files';
  const publicUrl = (
    process.env.CLOUDFLARE_R2_PUBLIC_URL ||
    `https://${bucket}.${accountId}.r2.cloudflarestorage.com`
  ).replace(/\/+$/, '');

  if (!accountId || !accessKeyId || !secretAccessKey) {
    return null;
  }

  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  return { client, bucket, publicUrl };
}

// Strict MIME whitelist — SVG intentionally excluded to prevent Stored XSS
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'text/plain',
  'text/csv',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/zip',
]);

const ALLOWED_FOLDERS = new Set(['documents', 'leads', 'clients', 'general', 'avatars']);
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25MB max direct/presigned upload
const MAX_REQUEST_JSON_BYTES = 10 * 1024 * 1024; // 10MB cap for JSON base64 bodies

const EXTENSION_MIME_MAP: Record<string, Set<string>> = {
  pdf: new Set(['application/pdf']),
  jpg: new Set(['image/jpeg']),
  jpeg: new Set(['image/jpeg']),
  png: new Set(['image/png']),
  webp: new Set(['image/webp']),
  gif: new Set(['image/gif']),
  txt: new Set(['text/plain']),
  csv: new Set(['text/csv', 'text/plain']),
  doc: new Set(['application/msword']),
  docx: new Set(['application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  xls: new Set(['application/vnd.ms-excel']),
  xlsx: new Set(['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']),
  zip: new Set(['application/zip']),
};

export function validateFileMagicBytes(buffer: Buffer, claimedMime: string): boolean {
  if (!buffer || buffer.length === 0) return false;

  switch (claimedMime) {
    case 'application/pdf':
      return buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-';

    case 'image/png':
      return (
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );

    case 'image/jpeg':
      return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;

    case 'image/gif': {
      if (buffer.length < 6) return false;
      const hdr = buffer.subarray(0, 6).toString('ascii');
      return hdr === 'GIF87a' || hdr === 'GIF89a';
    }

    case 'image/webp':
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );

    case 'application/zip':
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      return (
        buffer.length >= 4 &&
        buffer[0] === 0x50 &&
        buffer[1] === 0x4b &&
        ((buffer[2] === 0x03 && buffer[3] === 0x04) ||
          (buffer[2] === 0x05 && buffer[3] === 0x06))
      );

    case 'application/msword':
    case 'application/vnd.ms-excel':
      return (
        buffer.length >= 8 &&
        buffer[0] === 0xd0 &&
        buffer[1] === 0xcf &&
        buffer[2] === 0x11 &&
        buffer[3] === 0xe0 &&
        buffer[4] === 0xa1 &&
        buffer[5] === 0xb1 &&
        buffer[6] === 0x1a &&
        buffer[7] === 0xe1
      );

    case 'text/plain':
    case 'text/csv': {
      // Reject binary NUL bytes and HTML/SVG/script payloads to prevent stored XSS
      if (buffer.includes(0x00)) return false;
      const sample = buffer.subarray(0, Math.min(buffer.length, 4096)).toString('utf8').toLowerCase();
      if (/<(script|html|svg|iframe|object|embed)\b|<!doctype\s+html/i.test(sample)) {
        return false;
      }
      return true;
    }

    default:
      return false;
  }
}

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  const corsOk = applyCors(req, res, 'GET, POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(corsOk ? 200 : 403).end();
  }
  if (!corsOk) {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use GET or POST.' });
  }

  const ip = getClientIp(req);
  const ipRate = await checkDistributedRateLimit(`upload-ip:${ip}`, 40, 60_000);
  if (!ipRate.allowed) {
    res.setHeader('Retry-After', String(ipRate.retryAfterSec));
    return res.status(429).json({ error: 'Too many requests.' });
  }

  // Server-side JWT + partner/admin authorization required
  const auth = await verifySupabaseAuth(req);
  if (!auth) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (!isAuthorizedAdmin(auth.user)) {
    return res.status(403).json({ error: 'Forbidden: administrator authorization required.' });
  }

  const userRate = await checkDistributedRateLimit(`upload-user:${auth.user.id}`, 30, 60_000);
  if (!userRate.allowed) {
    res.setHeader('Retry-After', String(userRate.retryAfterSec));
    return res.status(429).json({ error: 'Rate limit exceeded.' });
  }

  const r2Config = getR2Client();

  if (req.method === 'GET') {
    return res.status(200).json({
      service: 'Cloudflare R2 Storage Service',
      configured: !!r2Config,
      maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
      allowedTypes: Array.from(ALLOWED_MIME_TYPES),
    });
  }

  if (!r2Config) {
    return res.status(503).json({
      error: 'Storage service is not configured.',
      configured: false,
    });
  }

  if (isPayloadTooLarge(req, MAX_REQUEST_JSON_BYTES)) {
    return res.status(413).json({ error: 'Request payload exceeds maximum size limit.' });
  }

  try {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'Invalid request body.' });
    }

    const {
      action = 'presign',
      filename,
      contentType,
      folder = 'documents',
      entityId,
      key,
      base64Data,
    } = body;

    if (action !== 'presign' && action !== 'upload' && action !== 'delete' && action !== 'sign-download') {
      return res.status(400).json({ error: 'Invalid storage action.' });
    }

    // ── Signed Download URL action ───────────────────────────────────────────
    if (action === 'sign-download') {
      if (typeof key !== 'string' || !key.trim() || key.includes('..') || key.startsWith('/')) {
        return res.status(400).json({ error: 'Valid object key is required.' });
      }
      const prefix = key.split('/')[0];
      if (!ALLOWED_FOLDERS.has(prefix)) {
        return res.status(403).json({ error: 'Access outside permitted storage scope is denied.' });
      }

      const getCommand = new GetObjectCommand({
        Bucket: r2Config.bucket,
        Key: key,
      });
      const downloadUrl = await getSignedUrl(r2Config.client, getCommand, {
        expiresIn: 300, // 5 minutes expiration
      });
      return res.status(200).json({ success: true, downloadUrl });
    }

    // ── Delete action ────────────────────────────────────────────────────────
    if (action === 'delete') {
      if (typeof key !== 'string' || !key.trim() || key.includes('..') || key.startsWith('/')) {
        return res.status(400).json({ error: 'Valid object key is required for deletion.' });
      }
      const prefix = key.split('/')[0];
      if (!ALLOWED_FOLDERS.has(prefix)) {
        return res.status(403).json({ error: 'Deletion outside permitted storage scope is denied.' });
      }

      await r2Config.client.send(
        new DeleteObjectCommand({
          Bucket: r2Config.bucket,
          Key: key,
        })
      );
      return res.status(200).json({ success: true });
    }

    // ── Presign / Upload validations ─────────────────────────────────────────
    if (typeof filename !== 'string' || !filename.trim() || filename.length > 180) {
      return res.status(400).json({ error: 'Valid filename is required.' });
    }

    const safeMime = typeof contentType === 'string' ? contentType.trim().toLowerCase() : '';
    if (!ALLOWED_MIME_TYPES.has(safeMime)) {
      return res.status(400).json({
        error: 'File type is not permitted.',
      });
    }

    const safeFolder = typeof folder === 'string' && ALLOWED_FOLDERS.has(folder) ? folder : 'documents';
    const cleanName = filename.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/^\.+/, '');
    if (!cleanName) {
      return res.status(400).json({ error: 'Invalid filename.' });
    }

    // Verify filename extension matches claimed MIME type
    const ext = cleanName.includes('.') ? cleanName.split('.').pop()?.toLowerCase() ?? '' : '';
    if (!ext || !EXTENSION_MIME_MAP[ext]?.has(safeMime)) {
      return res.status(400).json({ error: 'File extension does not match permitted file type.' });
    }

    const safeEntity =
      typeof entityId === 'string' && entityId.trim()
        ? `${entityId.replace(/[^a-zA-Z0-9_-]/g, '')}/`
        : '';
    const uniqueKey = `${safeFolder}/${safeEntity}${Date.now()}_${cleanName}`;

    if (action === 'upload') {
      if (typeof base64Data !== 'string' || !base64Data) {
        return res.status(400).json({ error: 'base64Data is required for direct upload.' });
      }
      const normalizedB64 = base64Data.replace(/\s+/g, '');
      const buffer = Buffer.from(normalizedB64, 'base64');
      if (buffer.length === 0 || buffer.length > MAX_FILE_SIZE_BYTES) {
        return res.status(400).json({ error: 'Invalid file size.' });
      }

      // Validate actual file contents (magic bytes), not just MIME headers
      if (!validateFileMagicBytes(buffer, safeMime)) {
        return res.status(400).json({ error: 'File content does not match declared file type.' });
      }

      await r2Config.client.send(
        new PutObjectCommand({
          Bucket: r2Config.bucket,
          Key: uniqueKey,
          Body: buffer,
          ContentType: safeMime,
          ContentDisposition: safeMime.startsWith('image/') ? 'inline' : 'attachment',
        })
      );

      const downloadUrl = await getSignedUrl(
        r2Config.client,
        new GetObjectCommand({ Bucket: r2Config.bucket, Key: uniqueKey }),
        { expiresIn: 300 }
      );
      return res.status(200).json({
        success: true,
        key: uniqueKey,
        downloadUrl,
        size: buffer.length,
      });
    }

    // ── Generate Presigned PUT URL ───────────────────────────────────────────
    const putCommand = new PutObjectCommand({
      Bucket: r2Config.bucket,
      Key: uniqueKey,
      ContentType: safeMime,
    });

    const uploadUrl = await getSignedUrl(r2Config.client, putCommand, {
      expiresIn: 900, // 15 minutes expiration
    });

    const publicUrl = `${r2Config.publicUrl}/${uniqueKey}`;

    return res.status(200).json({
      success: true,
      action: 'presign',
      uploadUrl,
      publicUrl,
      key: uniqueKey,
    });
  } catch (error) {
    console.error('[UPLOAD] Storage Error:', error instanceof Error ? error.message : 'Unknown error');
    return res.status(500).json({ error: 'Failed to process storage request.' });
  }
}
