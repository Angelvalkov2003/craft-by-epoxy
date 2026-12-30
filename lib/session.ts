import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { env, localBackend, missingEnv } from "./env";

const COOKIE = "cbe_admin";
const DAYS = 7;
const digest = (s: string) => createHash("sha256").update(s).digest();
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

function key() {
  const secret = env("ADMIN_SESSION_SECRET");
  if (secret.length < 32) throw new Error("ADMIN_SESSION_SECRET трябва да е поне 32 знака.");
  // Паролата участва в ключа, така че смяната ѝ прекратява старите сесии.
  return createHmac("sha256", secret).update(env("ADMIN_PASSWORD")).digest();
}
const sign = (value: string) => createHmac("sha256", key()).update(value).digest("base64url");

export const passwordMatches = (input: string) => same(input, env("ADMIN_PASSWORD"));

export async function startSession() {
  const exp = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production" && !localBackend, sameSite: "strict", path: "/", maxAge: DAYS * 86400,
  });
}
export const endSession = async () => (await cookies()).delete(COOKIE);

export async function isAdmin() {
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (missingEnv().length) return false; // без ключове никой не е вътре
  return !!exp && !!sig && same(sig, sign(exp)) && Number(exp) > Date.now();
}

/** Извиква се в началото на всяка админ страница и всяко админ действие. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}

/** IP адресът се пази само като хеш. */
export async function clientKey(scope: string) {
  const h = await headers();
  const ip = h.get("x-vercel-forwarded-for") ?? h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  return `${scope}:${createHmac("sha256", env("ADMIN_SESSION_SECRET")).update(ip).digest("hex").slice(0, 32)}`;
}
