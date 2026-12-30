import "server-only";

export function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Липсва променлива на средата: ${name}. Виж .env.example и README.md.`);
  return value;
}

/** Без тези петте сайтът не може да тръгне. Връща само имената на липсващите, никога стойности. */
export const missingEnv = () =>
  ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SERVICE_ROLE_KEY", "ADMIN_PASSWORD", "ADMIN_SESSION_SECRET"].filter((n) => !process.env[n]);

/** Само за `npm run dev:local`. Във Vercel винаги е изключено. */
export const localBackend = process.env.VERCEL ? undefined : process.env.LOCAL_BACKEND_URL;

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
