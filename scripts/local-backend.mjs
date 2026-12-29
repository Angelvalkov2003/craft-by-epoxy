// Локален заместител на Supabase, Cloudinary и Resend за разработка без ключове.
// Истински Postgres (PGlite) с истинската миграция и роли, зад малка част от PostgREST.
import { createServer } from "node:http";
import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

export const LOCAL = {
  port: 54330,
  anon: "local-anon",
  service: "local-service",
  cloudKey: "localkey",
  cloudSecret: "localsecret",
};

const ident = (s) => {
  if (!/^[a-z_][a-z0-9_]*$/.test(s)) throw Object.assign(new Error(`Bad identifier ${s}`), { status: 400 });
  return `"${s}"`;
};
const OPS = { eq: "=", neq: "<>", gt: ">", gte: ">=", lt: "<", lte: "<=", ilike: "ilike", like: "like" };

export async function startBackend({ dataDir, port = LOCAL.port } = {}) {
  if (dataDir) mkdirSync(dataDir, { recursive: true });
  const db = await PGlite.create(dataDir ? `${dataDir}/db` : undefined);
  const ready = await db.query("select to_regclass('public.settings') as t");
  if (!ready.rows[0].t) {
    await db.exec("create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;");
    const dir = new URL("../supabase/migrations/", import.meta.url);
    for (const f of readdirSync(dir).sort()) await db.exec(readFileSync(new URL(f, dir), "utf8"));
  }

  // Качените снимки са във файл, за да преживеят рестарт.
  const store = dataDir && `${dataDir}/uploads.json`;
  const files = new Map(store && existsSync(store) ? JSON.parse(readFileSync(store, "utf8")) : []);
  const outbox = [];
  // Зарежда се предварително: заявка към db вътре в транзакция би чакала сама себе си.
  const types = {};
  for (const c of (await db.query("select table_name, column_name, data_type from information_schema.columns where table_schema='public'")).rows)
    (types[c.table_name] ??= {})[c.column_name] = c.data_type;

  function where(params, values) {
    const out = [];
    for (const [key, raw] of params) {
      if (["select", "order", "limit", "offset", "on_conflict", "columns"].includes(key)) continue;
      const not = raw.startsWith("not.");
      const [op, ...rest] = (not ? raw.slice(4) : raw).split(".");
      const v = rest.join(".");
      let sql;
      if (op === "is") sql = `${ident(key)} is ${v === "null" ? "null" : v === "true" ? "true" : "false"}`;
      else if (op === "in") {
        const list = v.slice(1, -1).split(",").filter(Boolean).map((x) => x.replace(/^"|"$/g, ""));
        values.push(list);
        sql = `${ident(key)}::text = any($${values.length}::text[])`;
      } else if (OPS[op]) {
        values.push(op.includes("like") ? v.replaceAll("*", "%") : v);
        sql = op === "eq" || op === "neq" ? `${ident(key)}::text ${OPS[op]} $${values.length}` : `${ident(key)} ${OPS[op]} $${values.length}`;
      } else throw Object.assign(new Error(`Unsupported operator ${op}`), { status: 400 });
      out.push(not ? `not (${sql})` : sql);
    }
    return out.length ? ` where ${out.join(" and ")}` : "";
  }

  async function rest(req, url, body, role) {
    const path = url.pathname.replace("/rest/v1/", "");
    return db.transaction(async (tx) => {
      await tx.exec(`set local role ${role}`);
      if (path.startsWith("rpc/")) {
        const args = Object.entries(body ?? {});
        const sql = `select public.${ident(path.slice(4))}(${args.map(([k], i) => `${ident(k)} => $${i + 1}`).join(", ")}) as r`;
        const r = await tx.query(sql, args.map(([, v]) => (v && typeof v === "object" ? JSON.stringify(v) : v)));
        return { rows: r.rows[0].r, scalar: true };
      }
      const t = `public.${ident(path)}`;
      const values = [];
      if (req.method === "GET" || req.method === "HEAD") {
        const w = where(url.searchParams, values);
        const cols = (url.searchParams.get("select") ?? "*").split(",").map((c) => (c === "*" ? "*" : ident(c.trim()))).join(", ");
        const order = url.searchParams.get("order")?.split(",").map((o) => {
          const [c, d] = o.split(".");
          return `${ident(c)} ${d === "desc" ? "desc" : "asc"}`;
        }).join(", ");
        const count = (await tx.query(`select count(*)::int as n from ${t}${w}`, values)).rows[0].n;
        const limit = parseInt(url.searchParams.get("limit") ?? "1000", 10);
        const offset = parseInt(url.searchParams.get("offset") ?? "0", 10);
        const r = await tx.query(`select ${cols} from ${t}${w}${order ? ` order by ${order}` : ""} limit ${limit} offset ${offset}`, values);
        return { rows: r.rows, count, offset };
      }
      const ct = types[path] ?? {};
      const enc = (k, v) => (ct[k] === "jsonb" && v !== null ? JSON.stringify(v) : v);
      if (req.method === "POST") {
        const list = Array.isArray(body) ? body : [body];
        const rows = [];
        const conflict = url.searchParams.get("on_conflict");
        const merge = (req.headers.prefer ?? "").includes("merge-duplicates");
        for (const row of list) {
          const keys = Object.keys(row);
          const vals = keys.map((k) => enc(k, row[k]));
          const up = merge ? ` on conflict (${ident(conflict ?? "id")}) do update set ${keys.map((k) => `${ident(k)} = excluded.${ident(k)}`).join(", ")}` : "";
          const r = await tx.query(`insert into ${t} (${keys.map(ident).join(", ")}) values (${keys.map((_, i) => `$${i + 1}`).join(", ")})${up} returning *`, vals);
          rows.push(...r.rows);
        }
        return { rows, status: 201 };
      }
      if (req.method === "PATCH") {
        const set = Object.entries(body).map(([k, v]) => (values.push(enc(k, v)), `${ident(k)} = $${values.length}`)).join(", ");
        const r = await tx.query(`update ${t} set ${set}${where(url.searchParams, values)} returning *`, values);
        return { rows: r.rows };
      }
      if (req.method === "DELETE") {
        const r = await tx.query(`delete from ${t}${where(url.searchParams, values)} returning *`, values);
        return { rows: r.rows };
      }
      throw Object.assign(new Error("Method not allowed"), { status: 405 });
    });
  }

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${port}`);
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
    const send = (status, data, headers = {}) => {
      res.writeHead(status, { "content-type": "application/json", ...cors, ...headers });
      res.end(data === undefined || req.method === "HEAD" ? undefined : JSON.stringify(data));
    };
    try {
      if (req.method === "OPTIONS") return send(200, {});
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks);

      if (url.pathname.startsWith("/uploads/")) {
        const f = files.get(url.pathname);
        if (!f) return send(404, { error: "not found" });
        res.writeHead(200, { "content-type": f.type, ...cors });
        return res.end(Buffer.from(f.data, "base64"));
      }
      if (/\/image\/(upload|destroy)$/.test(url.pathname)) {
        const form = await new Response(raw, { headers: { "content-type": req.headers["content-type"] } }).formData();
        const p = Object.fromEntries([...form].filter(([k]) => !["file", "api_key", "signature"].includes(k)));
        const base = Object.keys(p).sort().map((k) => `${k}=${p[k]}`).join("&");
        const sig = createHash("sha1").update(base + LOCAL.cloudSecret).digest("hex");
        if (sig !== form.get("signature")) return send(401, { error: { message: "Invalid Signature" } });
        if (url.pathname.endsWith("destroy")) return send(200, { result: "ok" });
        const file = form.get("file");
        const id = `${p.folder ?? "x"}/${randomUUID()}`;
        const path = `/uploads/${id}`;
        files.set(path, { type: file.type, data: Buffer.from(await file.arrayBuffer()).toString("base64") });
        if (store) writeFileSync(store, JSON.stringify([...files]));
        return send(200, { public_id: id, secure_url: `http://localhost:${port}${path}`, width: 1200, height: 900 });
      }
      if (url.pathname === "/emails" && req.method === "POST") {
        outbox.push(JSON.parse(raw));
        return send(200, { id: randomUUID() });
      }
      if (url.pathname === "/emails") return send(200, outbox);
      if (!url.pathname.startsWith("/rest/v1/")) return send(404, { message: "not found" });

      const role = { [LOCAL.anon]: "anon", [LOCAL.service]: "service_role" }[req.headers.apikey];
      if (!role) return send(401, { message: "Invalid API key" });
      const { rows, scalar, count, offset, status } = await rest(req, url, raw.length ? JSON.parse(raw) : null, role);
      const headers = count !== undefined ? { "content-range": `${offset}-${offset + rows.length - 1}/${count}` } : {};
      if (scalar) return send(200, rows);
      if ((req.headers.accept ?? "").includes("vnd.pgrst.object")) {
        if (rows.length !== 1) return send(406, { code: "PGRST116", message: "not a single row", details: `The result contains ${rows.length} rows` });
        return send(200, rows[0], headers);
      }
      send(status ?? 200, rows, headers);
    } catch (e) {
      send(e.status ?? (e.code === "42501" ? 403 : e.code === "23505" ? 409 : 400), { code: e.code ?? "XX000", message: e.message, details: null, hint: null });
    }
  });
  await new Promise((ok, bad) => server.once("error", bad).listen(port, "127.0.0.1", ok));
  return { db, outbox, close: async () => { server.closeAllConnections(); server.close(); await db.close(); } };
}
