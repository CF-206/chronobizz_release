/**
 * Client Supabase du navigateur.
 *
 * Le mode est choisi à la compilation :
 * - clés présentes dans `.env.local` → Supabase ;
 * - sinon, ou `VITE_DEMO=1` → mode démo (données fictives, aucun serveur).
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const CLE = (
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ??
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)
)?.trim();
const DEMO_FORCEE = (import.meta.env.VITE_DEMO as string | undefined) === "1";

export const MODE_SUPABASE = Boolean(URL && CLE) && !DEMO_FORCEE;

let client: SupabaseClient | null = null;

/** Client unique de l'application (null en mode démo). */
export function supabase(): SupabaseClient {
  if (!MODE_SUPABASE) {
    throw new Error("Supabase n'est pas configuré.");
  }
  if (!client) {
    client = createClient(URL as string, CLE as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}
