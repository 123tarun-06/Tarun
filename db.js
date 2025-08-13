import sqlite3 from "sqlite3";
import path from "path";
import { fileURLToPath } from "url";

sqlite3.verbose();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, "inventory.db");

export const db = new sqlite3.Database(DB_PATH);

export function initDb() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        batchNo TEXT NOT NULL,
        expiryDate TEXT NOT NULL,   -- store as ISO (YYYY-MM-DD)
        quantity INTEGER NOT NULL CHECK (quantity >= 0),
        createdAt TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);

    db.run(`CREATE INDEX IF NOT EXISTS idx_items_name ON items(name)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_items_expiry ON items(expiryDate)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_items_batch ON items(batchNo)`);
  });
}
