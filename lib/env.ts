import "server-only";

export function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Липсва променлива на средата: ${name}. Виж .env.example и README.md.`);
  return value;
}

/** Само за `npm run dev:local`. Във Vercel винаги е изключено. */
export const localBackend = process.env.VERCEL ? undefined : process.env.LOCAL_BACKEND_URL;

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
