import Database from 'better-sqlite3'
import path from 'path'

const DB_PATH = path.join(process.cwd(), '.data', 'stockpulse.db')

let _db: Database.Database | null = null

export function getDb(): Database.Database {
  if (_db) return _db
  const fs = require('fs')
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
  _db = new Database(DB_PATH)
  _db.pragma('journal_mode = WAL')
  migrate(_db)
  return _db
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS edgar_snapshots (
      cik          TEXT PRIMARY KEY,
      fund         TEXT NOT NULL,
      manager      TEXT NOT NULL,
      filing_date  TEXT NOT NULL,
      total_value  INTEGER NOT NULL,
      positions    TEXT NOT NULL,
      fetched_at   INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS real_money_snapshots (
      cik          TEXT PRIMARY KEY,
      name         TEXT NOT NULL,
      type         TEXT NOT NULL,
      country      TEXT NOT NULL,
      filing_date  TEXT NOT NULL,
      total_value  INTEGER NOT NULL,
      positions    TEXT NOT NULL,
      fetched_at   INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS index_a_holdings (
      ticker        TEXT PRIMARY KEY,
      weight        REAL NOT NULL,
      holder_count  INTEGER NOT NULL,
      avg_weight    REAL NOT NULL,
      holders       TEXT NOT NULL,
      updated_at    INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS index_a_nav (
      date          TEXT PRIMARY KEY,
      nav           REAL NOT NULL,
      benchmark_nav REAL NOT NULL
    );
  `)
}
