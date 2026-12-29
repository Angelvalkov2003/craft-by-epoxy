import "server-only";
import { createHash } from "node:crypto";
import { env, localBackend } from "./env";

function config() {
  const u = new URL(env("CLOUDINARY_URL"));
  return { key: decodeURIComponent(u.username), secret: decodeURIComponent(u.password), cloud: u.hostname };
}
const api = (cloud: string, action: string) => `${localBackend ?? "https://api.cloudinary.com"}/v1_1/${cloud}/image/${action}`;

/** Подписва качване. Преобразуването се прилага при качването и маха метаданните. */
export function signUpload(folder: "products" | "inquiries") {
  const { key, secret, cloud } = config();
  const params: Record<string, string> = {
    allowed_formats: "jpg,png,webp",
    folder: `craft-by-epoxy/${folder}`,
    timestamp: String(Math.floor(Date.now() / 1000)),
    transformation: "c_limit,h_2000,w_2000,fl_force_strip",
  };
  return { url: api(cloud, "upload"), fields: { ...params, api_key: key, signature: sign(params, secret) } };
}

function sign(params: Record<string, string>, secret: string) {
  const base = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  return createHash("sha1").update(base + secret).digest("hex");
}

export async function uploadImage(file: Blob, folder: "products" | "inquiries") {
  const { url, fields } = signUpload(folder);
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  form.set("file", file, "image");
  const res = await fetch(url, { method: "POST", body: form, signal: AbortSignal.timeout(20000) });
  const json = await res.json();
  if (!res.ok) throw new Error(`Cloudinary: ${json.error?.message ?? res.status}`);
  return { url: json.secure_url as string, public_id: json.public_id as string };
}

/** Изтрива без да спира основното действие при грешка. */
export async function destroyImages(ids: string[]) {
  const { key, secret, cloud } = config();
  await Promise.allSettled(ids.map((public_id) => {
    const params = { public_id, timestamp: String(Math.floor(Date.now() / 1000)) };
    const form = new FormData();
    for (const [k, v] of Object.entries({ ...params, api_key: key, signature: sign(params, secret) })) form.set(k, v);
    return fetch(api(cloud, "destroy"), { method: "POST", body: form });
  }));
}
