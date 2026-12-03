#!/usr/bin/env node
/**
 * Database utilities for Asim Jewellery Studio.
 *
 *   node scripts/db.mjs init         create the schema and seed the catalogue
 *   node scripts/db.mjs seed         re-seed (only fills empty collections)
 *   node scripts/db.mjs reset        wipe the store and re-seed from scratch
 *   node scripts/db.mjs export       dump the store to ./data/export-<date>.json
 *   node scripts/db.mjs import <f>   load a JSON dump into the configured driver
 *   node scripts/db.mjs admin        add or reset a console admin account
 *   node scripts/db.mjs status       show the active driver and row counts
 *
 * The driver is chosen by DB_DRIVER (file | pg | mongo) in .env.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import bcrypt from "bcryptjs";
import "dotenv/config";

const ROOT = process.cwd();
const DATA_FILE = path.join(ROOT, "data", "store.json");
const SEED_FILE = path.join(ROOT, "src", "data", "seed-store.json");

// Must stay in step with src/lib/store-types.ts StoreShape. A missing entry
// here silently drops that collection on reset/export — which is how uploaded
// imagery was disappearing from a freshly seeded store.
const COLLECTIONS = [
  "admins", "customers", "categories", "collections", "products", "reviews",
  "orders", "articles", "enquiries", "subscribers", "campaigns", "faqs",
  "settings", "media",
];

const empty = () => Object.fromEntries(COLLECTIONS.map((name) => [name, []]));

function normalize(raw) {
  const store = empty();
  for (const name of COLLECTIONS) {
    store[name] = Array.isArray(raw?.[name]) ? raw[name] : [];
  }
  return store;
}

async function readSeed() {
  return normalize(JSON.parse(await fs.readFile(SEED_FILE, "utf8")));
}

function driverName() {
  const requested = (process.env.DB_DRIVER || "file").toLowerCase();
  if (["pg", "postgres", "postgresql"].includes(requested)) return "pg";
  if (["mongo", "mongodb"].includes(requested)) return "mongo";
  return "file";
}

/* ── file driver ─────────────────────────────────────────────── */
const fileDriver = {
  async load() {
    try {
      return normalize(JSON.parse(await fs.readFile(DATA_FILE, "utf8")));
    } catch {
      return empty();
    }
  },
  async save(data) {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
  },
};

/* ── postgres driver ─────────────────────────────────────────── */
async function pgPool() {
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ajs_documents (
      collection text PRIMARY KEY,
      payload    jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  return pool;
}

const pgDriver = {
  async load() {
    const pool = await pgPool();
    const { rows } = await pool.query("SELECT collection, payload FROM ajs_documents");
    await pool.end();
    const store = empty();
    for (const row of rows) store[row.collection] = row.payload;
    return store;
  },
  async save(data) {
    const pool = await pgPool();
    for (const name of COLLECTIONS) {
      await pool.query(
        `INSERT INTO ajs_documents (collection, payload) VALUES ($1, $2::jsonb)
         ON CONFLICT (collection) DO UPDATE SET payload = EXCLUDED.payload, updated_at = now()`,
        [name, JSON.stringify(data[name])],
      );
    }
    await pool.end();
  },
};

/* ── mongo driver ────────────────────────────────────────────── */
async function mongoDb() {
  const { MongoClient } = await import("mongodb");
  const client = await MongoClient.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017");
  return { client, db: client.db(process.env.MONGODB_DB || "asim_jewellery") };
}

const mongoDriver = {
  async load() {
    const { client, db } = await mongoDb();
    const store = empty();
    for (const name of COLLECTIONS) {
      const doc = await db.collection(name).findOne({ _id: "root" });
      store[name] = doc?.data ?? [];
    }
    await client.close();
    return store;
  },
  async save(data) {
    const { client, db } = await mongoDb();
    for (const name of COLLECTIONS) {
      await db.collection(name).replaceOne({ _id: "root" }, { _id: "root", data: data[name] }, { upsert: true });
    }
    await client.close();
  },
};

const DRIVERS = { file: fileDriver, pg: pgDriver, mongo: mongoDriver };

function activeDriver() {
  return DRIVERS[driverName()];
}

function counts(store) {
  return COLLECTIONS.map((name) => `${name}: ${store[name].length}`).join(" · ");
}

/* ── commands ────────────────────────────────────────────────── */
const command = process.argv[2] || "status";
const driver = activeDriver();

try {
  if (command === "status") {
    const store = await driver.load();
    console.log(`driver: ${driverName()}`);
    console.log(counts(store));
    if (driverName() === "file") console.log(`file:   ${DATA_FILE}`);
  } else if (command === "init" || command === "seed") {
    const existing = await driver.load();
    const hasContent = COLLECTIONS.some((name) => existing[name].length > 0);
    if (hasContent && command === "seed") {
      console.log("Store already contains data — use `reset` to replace it.");
    } else {
      const seed = await readSeed();
      if (hasContent) {
        // keep any existing admin accounts so a reset does not lock you out
        if (existing.admins.length > 0) seed.admins = existing.admins;
      }
      await driver.save(seed);
      console.log(`seeded ${driverName()}: ${counts(seed)}`);
      console.log("console login: admin@asimjewellery.com / AsimStudio2026!  (change it after first sign-in)");
    }
  } else if (command === "reset") {
    const seed = await readSeed();
    await driver.save(seed);
    console.log(`reset ${driverName()} to the launch catalogue`);
  } else if (command === "export") {
    const store = await driver.load();
    const file = path.join(ROOT, "data", `export-${new Date().toISOString().slice(0, 10)}.json`);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(store, null, 2), "utf8");
    console.log(`exported to ${file}`);
  } else if (command === "import") {
    const file = process.argv[3];
    if (!file) throw new Error("usage: node scripts/db.mjs import <file.json>");
    const store = normalize(JSON.parse(await fs.readFile(path.resolve(file), "utf8")));
    await driver.save(store);
    console.log(`imported ${file} into ${driverName()}`);
  } else if (command === "admin") {
    const rl = readline.createInterface({ input, output });
    const store = await driver.load();
    const email = (process.env.ADMIN_EMAIL || (await rl.question("Admin email: "))).trim().toLowerCase();
    const name = process.env.ADMIN_NAME || (await rl.question("Display name: ")) || "Studio Admin";
    const password = process.env.ADMIN_PASSWORD || (await rl.question("Password (min 8 chars): "));
    rl.close();
    if (!email.includes("@")) throw new Error("That does not look like an email address.");
    if (password.length < 8) throw new Error("Choose a password of at least 8 characters.");
    const existing = store.admins.find((admin) => admin.email === email);
    const passwordHash = bcrypt.hashSync(password, 10);
    if (existing) {
      existing.passwordHash = passwordHash;
      existing.name = name;
      console.log(`password updated for ${email}`);
    } else {
      store.admins.push({
        id: `adm_${Date.now().toString(36)}`,
        name,
        email,
        passwordHash,
        role: "ADMIN",
        createdAt: new Date().toISOString(),
      });
      console.log(`admin created: ${email}`);
    }
    await driver.save(store);
  } else {
    console.log("commands: init | seed | reset | export | import <file> | admin | status");
  }
} catch (error) {
  console.error(`\n✗ ${error.message}`);
  if (driverName() === "pg") {
    console.error("  → is PostgreSQL running, and is DATABASE_URL correct in .env?");
  }
  if (driverName() === "mongo") {
    console.error("  → is mongod running, and is MONGODB_URI correct in .env?");
  }
  process.exit(1);
}
