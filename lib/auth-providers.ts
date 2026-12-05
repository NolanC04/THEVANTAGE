import "server-only";
import { env, supabaseConfigured } from "@/lib/env";

/**
 * Whether Google sign-in is switched on in Supabase (Authentication → Sign In / Providers → Google).
 * Read from Supabase's public settings so the button only shows when it works.
 * If the settings can't be read, Google is treated as off and email sign-in stays available.
 */
export async function googleSignInEnabled(): Promise<boolean> {
  if (!supabaseConfigured()) return false;
  try {
    const res = await fetch(`${env.supabaseUrl}/auth/v1/settings`, {
      headers: { apikey: env.supabaseAnonKey },
      next: { revalidate: 300 },
    });
    if (!res.ok) return false;
    const s = (await res.json()) as { external?: Record<string, boolean> };
    return s.external?.google === true;
  } catch {
    return false;
  }
}
