/**
 * Persistence layer for Asim Jewellery Studio.
 *
 * The whole store is a set of JSON documents. Three drivers implement the
 * same interface, chosen with DB_DRIVER:
 *
 *   file  → ./data/store.json      (zero-config for local dev & previews)
 *   pg    → PostgreSQL, one table, JSONB document per collection
 *   mongo → MongoDB, one document per collection
 *
 * No mock data is served in place of the store — the file driver is a real
 * database, it just happens to live on disk.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { SEED_STORE } from "./seed-data";
import type { CollectionName, StoreShape } from "@/lib/store-types";

export const COLLECTIONS: CollectionName[] = [
  "admins",
  "customers",
  "categories",
  "collections",
  "products",
  "reviews",
  "orders",
  "articles",
  "enquiries",
  "subscribers",
  "campaigns",
  "faqs",
  "settings",
  "media",
];

export function emptyStore(): StoreShape {
  return COLLECTIONS.reduce((acc, name) => {
    acc[name] = [] as never;
    return acc;
  }, {} as StoreShape);
}

export interface Driver {
  readonly kind: "file" | "pg" | "mongo";
  /** Load every collection. */
  load(): Promise<StoreShape>;
  /** Persist every collection (full snapshot write). */
  save(data: StoreShape): Promise<void>;
  /** Human-readable description shown in the console. */
  describe(): Promise<string>;
}

/* ── JSON file driver (default) ────────────────────────────────── */
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");
// The seed is imported, not read from disk: serverless bundles only trace real
// imports, so a runtime path into src/ resolves to nothing in production.
const SEED_FILE = path.join(process.cwd(), "src", "data", "seed-store.json");

let writeQueue: Promise<unknown> = Promise.resolve();

/**
 * Thrown when the active driver cannot persist. Serverless platforms mount the
 * application bundle read-only, so a file store can serve the catalogue but
 * cannot accept an order. Surfacing a clear message beats a stack trace.
 */
export class StoreReadOnlyError extends Error {
  constructor() {
    super(
      "This deployment is serving a read-only catalogue. Set DB_DRIVER to pg or mongo with a " +
        "real database (see README → Database setup) to accept orders, enquiries and edits.",
    );
    this.name = "StoreReadOnlyError";
  }
}

type FileSystem = Pick<typeof fs, "readFile" | "writeFile" | "mkdir" | "rename">;

export class FileDriver implements Driver {
  readonly kind = "file" as const;
  /** True once a write has failed, so we stop retrying on every request. */
  private readOnly = false;
  /** Held in memory when the filesystem refuses writes (Vercel, Lambda, etc.). */
  private memory: StoreShape | null = null;
  private readonly fs: FileSystem;

  /** `fs` is injectable so the read-only fallback can be tested without a container. */
  constructor(fileSystem: FileSystem = fs) {
    this.fs = fileSystem;
  }

  private async readSeed(): Promise<StoreShape> {
    // Imported copy first (always present in a deployment), on-disk copy second
    // so a locally edited seed still wins during development.
    try {
      return normalize(JSON.parse(await this.fs.readFile(SEED_FILE, "utf8")));
    } catch {
      return normalize(SEED_STORE as unknown as StoreShape);
    }
  }

  async load(): Promise<StoreShape> {
    if (this.memory) return this.memory;

    try {
      const raw = await this.fs.readFile(DATA_FILE, "utf8");
      return normalize(JSON.parse(raw));
    } catch {
      // No store file yet: try to materialise one, and fall back to serving the
      // seed from memory when the filesystem is read-only.
      const seed = await this.readSeed();
      try {
        await this.write(seed);
      } catch {
        this.readOnly = true;
        this.memory = seed;
      }
      return this.memory ?? seed;
    }
  }

  /** Write atomically: a temp file in the same directory, then rename. */
  private async write(data: StoreShape) {
    await this.fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${DATA_FILE}.${process.pid}.tmp`;
    await this.fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
    await this.fs.rename(tmp, DATA_FILE);
  }

  async save(data: StoreShape): Promise<void> {
    if (this.readOnly) throw new StoreReadOnlyError();

    // Serialise writes so concurrent requests cannot interleave.
    writeQueue = writeQueue.then(async () => {
      try {
        await this.write(data);
      } catch (error) {
        const code = (error as NodeJS.ErrnoException).code;
        if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
          this.readOnly = true;
          this.memory = data;
          throw new StoreReadOnlyError();
        }
        throw error;
      }
    });
    return writeQueue as Promise<void>;
  }

  async describe() {
    if (this.readOnly) return "Read-only catalogue · seed served from the bundle";
    return "Local JSON store · data/store.json";
  }
}

/* ── PostgreSQL driver ─────────────────────────────────────────── */
export class PgDriver implements Driver {
  readonly kind = "pg" as const;
  private pool: import("pg").Pool | null = null;

  private async getPool() {
    if (this.pool) return this.pool;
    const { Pool } = await import("pg");
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSL === "disable" ? false : undefined,
      max: 5,
    });
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS ajs_documents (
        collection text PRIMARY KEY,
        payload    jsonb NOT NULL,
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    return this.pool;
  }

  async load(): Promise<StoreShape> {
    const pool = await this.getPool();
    const { rows } = await pool.query<{ collection: string; payload: unknown }>(
      "SELECT collection, payload FROM ajs_documents",
    );
    if (rows.length === 0) {
      const seed = await readSeed();
      await this.save(seed);
      return seed;
    }
    const store = emptyStore();
    for (const row of rows) {
      if ((COLLECTIONS as string[]).includes(row.collection)) {
        (store as unknown as Record<string, unknown>)[row.collection] = row.payload;
      }
    }
    return normalize(store);
  }

  async save(data: StoreShape): Promise<void> {
    const pool = await this.getPool();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      for (const name of COLLECTIONS) {
        await client.query(
          `INSERT INTO ajs_documents (collection, payload, updated_at)
           VALUES ($1, $2::jsonb, now())
           ON CONFLICT (collection)
           DO UPDATE SET payload = EXCLUDED.payload, updated_at = now()`,
          [name, JSON.stringify(data[name] ?? [])],
        );
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async describe() {
    return "PostgreSQL · ajs_documents (JSONB)";
  }
}

/* ── MongoDB driver ────────────────────────────────────────────── */
export class MongoDriver implements Driver {
  readonly kind = "mongo" as const;
  private client: import("mongodb").MongoClient | null = null;

  private async db() {
    if (this.client) return this.client.db();
    const { MongoClient } = await import("mongodb");
    this.client = new MongoClient(
      process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
      { maxPoolSize: 5 },
    );
    await this.client.connect();
    return this.client.db(process.env.MONGODB_DB || "asim_jewellery");
  }

  async load(): Promise<StoreShape> {
    const db = await this.db();
    const store = emptyStore();
    for (const name of COLLECTIONS) {
      const doc = await db.collection(name).findOne({ _id: "root" as never });
      (store as unknown as Record<string, unknown>)[name] = doc?.data ?? [];
    }
    const hasContent = COLLECTIONS.some(
      (name) => (store[name] as unknown[]).length > 0,
    );
    if (!hasContent) {
      const seed = await readSeed();
      await this.save(seed);
      return seed;
    }
    return normalize(store);
  }

  async save(data: StoreShape): Promise<void> {
    const db = await this.db();
    for (const name of COLLECTIONS) {
      await db
        .collection(name)
        .replaceOne(
          { _id: "root" as never },
          { _id: "root", data: data[name] ?? [] } as never,
          { upsert: true },
        );
    }
  }

  async describe() {
    return `MongoDB · ${process.env.MONGODB_DB || "asim_jewellery"}`;
  }
}

/* ── helpers ───────────────────────────────────────────────────── */
async function readSeed(): Promise<StoreShape> {
  try {
    return normalize(JSON.parse(await fs.readFile(SEED_FILE, "utf8")));
  } catch {
    return emptyStore();
  }
}

function normalize(raw: Partial<StoreShape>): StoreShape {
  const store = emptyStore();
  for (const name of COLLECTIONS) {
    const value = raw[name];
    (store as unknown as Record<string, unknown>)[name] = Array.isArray(value) ? value : [];
  }
  return store;
}

let driver: Driver | null = null;

/**
 * Driver resolution order:
 *   1. DB_DRIVER, when set explicitly — always wins.
 *   2. file — the safe default, so a fresh clone boots with no setup.
 *   3. A connection string alone never overrides the default; opt in with
 *      DB_DRIVER=pg or DB_DRIVER=mongo (see README → Database setup).
 */
export function getDriver(): Driver {
  if (driver) return driver;
  const requested = (process.env.DB_DRIVER || "").toLowerCase().trim();
  if (requested === "pg" || requested === "postgres" || requested === "postgresql") {
    driver = new PgDriver();
  } else if (requested === "mongo" || requested === "mongodb") {
    driver = new MongoDriver();
  } else {
    driver = new FileDriver();
  }
  return driver;
}

/** Surfaced by /api/health and the store console so misconfiguration is obvious. */
export function describeDriverError(error: unknown, kind: Driver["kind"]) {
  const hint =
    kind === "pg"
      ? "Check DATABASE_URL and that PostgreSQL is running, then run `npm run db:init`."
      : kind === "mongo"
        ? "Check MONGODB_URI / MONGODB_DB and that mongod is running, then run `npm run db:init`."
        : "Check that the data directory is writable.";
  return `Could not reach the ${kind} store. ${hint}\n\n${(error as Error)?.message ?? error}`;
}
