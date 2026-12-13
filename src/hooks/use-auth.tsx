import { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { purgeLegacyCredentialCache } from "@/lib/partner-auth";
import { isSafeExternalUrl } from "@/lib/safe-url";

const PARTNER_MAP: Record<string, string> = {
  "hatimsuttar@gmail.com": "Hatim",
  "moizdhilawala99@gmail.com": "Moiz",
};

export const PARTNER_ID_MAP: Record<string, string> = {
  "hatimsuttar@gmail.com": "hatim",
  "moizdhilawala99@gmail.com": "moiz",
};

function getDisplayName(email: string | undefined): string {
  if (!email) return "Partner";
  const lower = email.toLowerCase();
  if (PARTNER_MAP[lower]) return PARTNER_MAP[lower];
  return email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
}

export function getPartnerId(email: string | undefined): string | null {
  if (!email) return null;
  const lower = email.toLowerCase();
  return PARTNER_ID_MAP[lower] ?? lower.split("@")[0].replace(/[^a-zA-Z0-9]/g, "");
}

/** Returns initials (1-2 chars) for the avatar circle */
export function getInitials(name: string): string {
  const parts = name.trim().split(" ");
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

type AuthContextType = {
  user: User | null;
  displayName: string;
  avatarUrl: string | null;
  partnerId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signOut: () => Promise<void>;
  updateAvatarUrl: (url: string | null) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const partnerId = getPartnerId(user?.email);
  const displayName = getDisplayName(user?.email);

  const syncAvatar = useCallback(async (email: string | undefined) => {
    if (!email) {
      setAvatarUrl(null);
      return;
    }
    const pid = getPartnerId(email);
    const cached = pid ? localStorage.getItem(`dk_avatar_${pid}`) : null;
    if (cached && isSafeExternalUrl(cached)) {
      setAvatarUrl(cached);
    } else if (cached && pid) {
      localStorage.removeItem(`dk_avatar_${pid}`);
    }

    try {
      const { data } = await supabase
        .from("partner_profiles")
        .select("avatar_url")
        .eq("email", email.toLowerCase())
        .maybeSingle();

      if (data && data.avatar_url && isSafeExternalUrl(data.avatar_url)) {
        setAvatarUrl(data.avatar_url);
        if (pid) localStorage.setItem(`dk_avatar_${pid}`, data.avatar_url);
      }
    } catch {
      // Silently fallback to cached avatar
    }
  }, []);

  useEffect(() => {
    // Scrub any legacy plaintext/synthetic localStorage credentials
    purgeLegacyCredentialCache();

    // Trust only verified Supabase Auth JWT sessions
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        syncAvatar(currentUser.email);
      } else {
        setAvatarUrl(null);
      }
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        syncAvatar(currentUser.email);
      } else {
        setAvatarUrl(null);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [syncAvatar]);

  const updateAvatarUrl = async (url: string | null) => {
    const safeUrl = url && isSafeExternalUrl(url) ? url.trim() : null;
    setAvatarUrl(safeUrl);
    if (partnerId) {
      if (safeUrl) {
        localStorage.setItem(`dk_avatar_${partnerId}`, safeUrl);
      } else {
        localStorage.removeItem(`dk_avatar_${partnerId}`);
      }
    }

    try {
      await supabase.auth.updateUser({
        data: { avatar_url: url || null },
      });
    } catch (err) {
      console.warn("Could not update auth metadata avatar:", err);
    }

    if (partnerId && user?.email) {
      try {
        await supabase.from("partner_profiles").upsert({
          id: partnerId,
          email: user.email.toLowerCase(),
          display_name: displayName,
          avatar_url: url || "",
          updated_at: new Date().toISOString(),
        });
      } catch (err) {
        console.warn("Could not upsert partner_profiles table:", err);
      }
    }
  };

  const signOut = async () => {
    purgeLegacyCredentialCache();
    setUser(null);
    setAvatarUrl(null);
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignored
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        displayName,
        avatarUrl,
        partnerId,
        isAuthenticated: !!user,
        isLoading,
        signOut,
        updateAvatarUrl,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
