import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  applyCors,
  checkRateLimit,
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
  const ipRate = checkRateLimit(`upload-ip:${ip}`, 40, 60_000);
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

  const userRate = checkRateLimit(`upload-user:${auth.user.id}`, 30, 60_000);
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

    if (action !== 'presign' && action !== 'upload' && action !== 'delete') {
      return res.status(400).json({ error: 'Invalid storage action.' });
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
    const safeEntity =
      typeof entityId === 'string' && entityId.trim()
        ? `${entityId.replace(/[^a-zA-Z0-9_-]/g, '')}/`
        : '';
    const uniqueKey = `${safeFolder}/${safeEntity}${Date.now()}_${cleanName}`;

    if (action === 'upload') {
      if (typeof base64Data !== 'string' || !base64Data) {
        return res.status(400).json({ error: 'base64Data is required for direct upload.' });
      }
      const buffer = Buffer.from(base64Data, 'base64');
      if (buffer.length === 0 || buffer.length > MAX_FILE_SIZE_BYTES) {
        return res.status(400).json({ error: 'Invalid file size.' });
      }

      await r2Config.client.send(
        new PutObjectCommand({
          Bucket: r2Config.bucket,
          Key: uniqueKey,
          Body: buffer,
          ContentType: safeMime,
        })
      );

      const publicUrl = `${r2Config.publicUrl}/${uniqueKey}`;
      return res.status(200).json({
        success: true,
        key: uniqueKey,
        publicUrl,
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
