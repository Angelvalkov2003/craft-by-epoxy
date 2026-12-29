import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";

const options = { auth: { persistSession: false, autoRefreshToken: false } };
let pub: SupabaseClient | undefined;
let admin: SupabaseClient | undefined;

/** Публичният ключ: вижда само активния каталог. */
export const publicDb = () => (pub ??= createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), options));

/** Сервизният ключ заобикаля RLS. Само за сървърни действия след проверка. */
export const adminDb = () => (admin ??= createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), options));

export async function must<T>(query: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as T;
}
