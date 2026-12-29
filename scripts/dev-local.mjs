// npm run dev:local – сайтът с локална база, без външни ключове. Данните са в .local/
import { spawn } from "node:child_process";
import { createClient } from "@supabase/supabase-js";
import { startBackend, LOCAL } from "./local-backend.mjs";
import { seed } from "./seed.mjs";

const url = `http://localhost:${LOCAL.port}`;
const backend = await startBackend({ dataDir: ".local" });
const db = createClient(url, LOCAL.service, { auth: { persistSession: false } });
const { count } = await db.from("products").select("*", { count: "exact", head: true });
if (!count) await seed(url, LOCAL.service);

const mode = process.argv[2] === "start" ? "start" : "dev";
console.log(`Админ: http://localhost:3000/admin (парола за локалния режим: local-demo)\nИмейли: ${url}/emails`);
const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", mode], {
  stdio: "inherit",
  env: {
    ...process.env,
    LOCAL_BACKEND_URL: url,
    NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
    NEXT_PUBLIC_SUPABASE_URL: url,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: LOCAL.anon,
    SUPABASE_SERVICE_ROLE_KEY: LOCAL.service,
    CLOUDINARY_URL: `cloudinary://${LOCAL.cloudKey}:${LOCAL.cloudSecret}@local`,
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: "local",
    RESEND_API_KEY: "local",
    RESEND_FROM_EMAIL: "Craft by Epoxy <local@example.com>",
    CONTACT_EMAIL: "shop@example.com",
    ADMIN_PASSWORD: "local-demo",
    ADMIN_SESSION_SECRET: "local-only-secret-that-is-long-enough-1234",
  },
});
const stop = async () => { next.kill(); await backend.close(); process.exit(0); };
next.on("exit", stop);
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
