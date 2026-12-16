import { createClient } from "@supabase/supabase-js";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** The mobile app reuses the same Supabase backend as the web app. */
export const supabase = createClient(url || "https://demo.supabase.co", anon || "demo-anon-key", {
  auth: { persistSession: true, autoRefreshToken: true },
});

export const isConfigured = Boolean(url && anon);
