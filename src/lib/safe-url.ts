/**
 * Validates that a URL uses an allowed web scheme (https:, http:) or is a safe
 * relative path before navigating or opening in a new tab.
 * Blocks javascript:, data:, vbscript:, and file: injection vectors.
 */
export function isSafeExternalUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || typeof rawUrl !== "string") return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function openSafeExternalUrl(rawUrl: string | null | undefined): void {
  if (!isSafeExternalUrl(rawUrl)) {
    console.warn("[Security] Blocked unsafe URL open attempt.");
    return;
  }
  window.open(rawUrl!.trim(), "_blank", "noopener,noreferrer");
}
