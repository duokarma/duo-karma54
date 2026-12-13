import { supabase } from "@/lib/supabase";

/**
 * DuoKarma Storage Client (Powered by Supabase Storage)
 * Bucket: duokarma-files
 */

export interface UploadOptions {
  folder?: "leads" | "clients" | "documents" | "general";
  entityId?: string;
  onProgress?: (percent: number) => void;
}

export interface UploadResult {
  publicUrl: string;
  key: string;
  fileName: string;
  fileSize: string;
  fileType: string;
  uploadedAt: string;
}

export interface StorageStatus {
  service: string;
  configured: boolean;
  bucket: string;
  maxFileSizeBytes: number;
}

export const STORAGE_BUCKET = "duokarma-files";
export const MAX_UPLOAD_SIZE_BYTES = 25 * 1024 * 1024; // 25MB

const ALLOWED_UPLOAD_MIMES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "text/plain",
  "text/csv",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/zip",
]);

/**
 * Client-side UX guard for file signature & size (never treated as a security boundary;
 * server-side /api/upload and Supabase RLS enforce the real security boundary).
 */
async function validateClientFile(file: File): Promise<void> {
  if (file.size <= 0 || file.size > MAX_UPLOAD_SIZE_BYTES) {
    throw new Error("File must be between 1 byte and 25 MB.");
  }
  const mime = (file.type || "").toLowerCase();
  if (!ALLOWED_UPLOAD_MIMES.has(mime)) {
    throw new Error("File type is not permitted.");
  }
  const headerBuf = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (mime === "application/pdf") {
    const hdr = String.fromCharCode(...headerBuf.slice(0, 5));
    if (hdr !== "%PDF-") throw new Error("File content does not match PDF format.");
  } else if (mime === "image/png") {
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (sig.some((b, i) => headerBuf[i] !== b)) {
      throw new Error("File content does not match PNG format.");
    }
  } else if (mime === "image/jpeg") {
    if (headerBuf[0] !== 0xff || headerBuf[1] !== 0xd8 || headerBuf[2] !== 0xff) {
      throw new Error("File content does not match JPEG format.");
    }
  }
}

/**
 * Check Supabase Storage connection
 */
export async function checkStorageStatus(): Promise<StorageStatus> {
  try {
    const { error } = await supabase.storage.from(STORAGE_BUCKET).list("", { limit: 1 });
    return {
      service: "Supabase Storage",
      configured: !error,
      bucket: STORAGE_BUCKET,
      maxFileSizeBytes: 50 * 1024 * 1024,
    };
  } catch {
    return {
      service: "Supabase Storage",
      configured: false,
      bucket: STORAGE_BUCKET,
      maxFileSizeBytes: 50 * 1024 * 1024,
    };
  }
}

/**
 * Upload a file directly to Supabase Storage bucket
 */
export async function uploadToStorage(
  file: File,
  options: UploadOptions = {}
): Promise<UploadResult> {
  await validateClientFile(file);

  const folder = options.folder || "documents";
  const entityId = options.entityId;

  // Sanitize filename to avoid weird character issues
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/^\.+/, "");
  const path = `${folder}/${entityId ? `${entityId}/` : ""}${Date.now()}_${cleanName}`;

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: true,
    });

  if (error) {
    console.error("Supabase Storage upload error:", error);
    throw new Error(error.message || "Failed to upload file to storage.");
  }

  // Private bucket: prefer short-lived signed URLs over public URLs
  const { data: signedData } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(data.path, 3600);

  const publicUrl =
    signedData?.signedUrl ||
    supabase.storage.from(STORAGE_BUCKET).getPublicUrl(data.path).data.publicUrl;

  let sizeStr = "";
  if (file.size < 1024 * 1024) {
    sizeStr = `${(file.size / 1024).toFixed(1)} KB`;
  } else {
    sizeStr = `${(file.size / 1024 / 1024).toFixed(2)} MB`;
  }

  return {
    publicUrl,
    key: data.path,
    fileName: file.name,
    fileSize: sizeStr,
    fileType: file.type || "application/octet-stream",
    uploadedAt: new Date().toISOString(),
  };
}

/**
 * Generates a fresh signed download URL for a private storage object key.
 */
export async function getSignedStorageUrl(key: string, expiresInSec = 300): Promise<string | null> {
  try {
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(key, expiresInSec);
    if (error || !data?.signedUrl) return null;
    return data.signedUrl;
  } catch {
    return null;
  }
}

/**
 * Delete a file from Supabase Storage
 */
export async function deleteFromStorage(path: string): Promise<boolean> {
  try {
    const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([path]);
    return !error;
  } catch (err) {
    console.error("Delete from storage error:", err);
    return false;
  }
}
