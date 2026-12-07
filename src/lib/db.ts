import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

/**
 * Single-file SQLite store. Kept deliberately simple and synchronous so the
 * whole platform runs from one process (Next.js route handlers).
 */
const DATA_DIR = process.env.SRAI_DATA_DIR || path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "secureresearch.db");

declare global {
  // eslint-disable-next-line no-var
  var __sraiDb: Database.Database | undefined;
}

export function db(): Database.Database {
  if (global.__sraiDb) return global.__sraiDb;
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const conn = new Database(DB_PATH);
  conn.pragma("journal_mode = WAL");
  conn.pragma("foreign_keys = ON");
  migrate(conn);
  global.__sraiDb = conn;
  return conn;
}

function migrate(conn: Database.Database) {
  conn.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'researcher',
    affiliation TEXT DEFAULT '',
    orcid TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    domain TEXT NOT NULL,
    area TEXT DEFAULT '',
    problem_statement TEXT DEFAULT '',
    objectives TEXT DEFAULT '[]',
    questions TEXT DEFAULT '[]',
    literature TEXT DEFAULT '[]',
    gap TEXT DEFAULT '',
    contribution TEXT DEFAULT '',
    methodology TEXT DEFAULT '',
    progress INTEGER DEFAULT 0,
    stage TEXT DEFAULT 'idea',
    status TEXT DEFAULT 'active',
    target_venue TEXT DEFAULT '',
    deadline TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS ideas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    payload TEXT NOT NULL,
    inputs TEXT NOT NULL,
    feasibility INTEGER DEFAULT 0,
    novelty INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS papers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
    corpus_id TEXT DEFAULT '',
    title TEXT NOT NULL,
    authors TEXT DEFAULT '',
    year INTEGER,
    venue TEXT DEFAULT '',
    doi TEXT DEFAULT '',
    url TEXT DEFAULT '',
    abstract TEXT DEFAULT '',
    tags TEXT DEFAULT '[]',
    notes TEXT DEFAULT '',
    status TEXT DEFAULT 'to-read',
    verified INTEGER DEFAULT 0,
    source TEXT DEFAULT 'manual',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS experiments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    variant TEXT DEFAULT '',
    dataset TEXT DEFAULT '',
    environment TEXT DEFAULT '',
    metrics TEXT NOT NULL,
    data_kind TEXT DEFAULT 'measured',
    notes TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    due TEXT,
    done INTEGER DEFAULT 0,
    priority TEXT DEFAULT 'medium',
    phase TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS drafts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    sections TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(project_id)
  );

  CREATE TABLE IF NOT EXISTS activity (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    label TEXT NOT NULL,
    meta TEXT DEFAULT '{}',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_projects_user ON projects(user_id);
  CREATE INDEX IF NOT EXISTS idx_papers_user ON papers(user_id);
  CREATE INDEX IF NOT EXISTS idx_experiments_project ON experiments(project_id);
  CREATE INDEX IF NOT EXISTS idx_tasks_user ON tasks(user_id);
  `);
}

export function logActivity(userId: number, kind: string, label: string, meta: Record<string, unknown> = {}) {
  db()
    .prepare("INSERT INTO activity (user_id, kind, label, meta) VALUES (?, ?, ?, ?)")
    .run(userId, kind, label, JSON.stringify(meta));
}

export function nowIso() {
  return new Date().toISOString().replace("T", " ").slice(0, 19);
}
