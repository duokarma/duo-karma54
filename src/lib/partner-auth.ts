import { supabase } from "./supabase";

export type PartnerId = "hatim" | "moiz";

const LEGACY_PWD_KEYS = ["dk_pwd_hatim", "dk_pwd_moiz", "dk_partner_session"];

/**
 * Scrubs any legacy plaintext credential keys from localStorage so
 * passwords and forged session objects never persist in browser storage.
 */
export function purgeLegacyCredentialCache(): void {
  if (typeof window === "undefined") return;
  try {
    for (const key of LEGACY_PWD_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access restrictions
  }
}

/**
 * Updates the currently authenticated partner's password via Supabase Auth
 * (salted Argon2/bcrypt server-side hashing — never stored in plaintext).
 */
export async function updatePartnerPassword(
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  const trimmed = newPassword.trim();
  if (trimmed.length < 8) {
    return { success: false, error: "Password must be at least 8 characters long." };
  }

  try {
    const { error } = await supabase.auth.updateUser({ password: trimmed });
    if (error) {
      return { success: false, error: error.message || "Failed to update password." };
    }
    purgeLegacyCredentialCache();
    return { success: true };
  } catch {
    return { success: false, error: "Unable to reach authentication server." };
  }
}
