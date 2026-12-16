import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = normalizeUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);

function normalizeUrl(raw?: string) {
  if (!raw?.trim()) return undefined;
  try {
    return new URL(raw.trim()).origin;
  } catch {
    return undefined;
  }
}
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const PRODUCT_BUCKET = "product-images";

export function isSupabaseConfigured() {
  return Boolean(url && (serviceKey || anonKey));
}

let readClient: SupabaseClient | null = null;
let writeClient: SupabaseClient | null = null;

/** Server-side client for reads: service role if available, otherwise anon (RLS public read). */
export function getReadClient() {
  if (!url || !(serviceKey || anonKey)) throw new Error("Supabase no está configurado");
  readClient ??= createClient(url, (serviceKey || anonKey)!, { auth: { persistSession: false } });
  return readClient;
}

/** Server-side client for admin writes. Requires the service role key. */
export function getWriteClient() {
  if (!url || !serviceKey) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY para guardar cambios");
  writeClient ??= createClient(url, serviceKey, { auth: { persistSession: false } });
  return writeClient;
}
