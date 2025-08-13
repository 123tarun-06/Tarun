import express from "express";
import { db } from "../db.js";

const router = express.Router();

/** Create item */
router.post("/", (req, res) => {
  const { name, batchNo, expiryDate, quantity } = req.body || {};
  if (!name || !batchNo || !expiryDate || quantity === undefined) {
    return res.status(400).json({ error: "All fields are required." });
  }
  const q = Number(quantity);
  if (!Number.isFinite(q) || q < 0) {
    return res.status(400).json({ error: "Quantity must be a non-negative number." });
  }
  db.run(
    `INSERT INTO items (name, batchNo, expiryDate, quantity) VALUES (?,?,?,?)`,
    [name.trim(), batchNo.trim(), expiryDate, q],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});

/** Get all items (with optional search query ?q=) */
router.get("/", (req, res) => {
  const { q } = req.query;
  const like = q ? `%${q}%` : null;
  const sql = q
    ? `SELECT * FROM items WHERE name LIKE ? OR batchNo LIKE ? ORDER BY datetime(expiryDate) ASC`
    : `SELECT * FROM items ORDER BY datetime(expiryDate) ASC`;

  const params = q ? [like, like] : [];
  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

/** Update quantity */
router.patch("/:id/quantity", (req, res) => {
  const id = Number(req.params.id);
  const { quantity } = req.body || {};
  const q = Number(quantity);
  if (!Number.isInteger(id) || !Number.isFinite(q) || q < 0) {
    return res.status(400).json({ error: "Invalid id or quantity." });
  }
  db.run(`UPDATE items SET quantity=? WHERE id=?`, [q, id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: "Item not found." });
    res.json({ ok: true });
  });
});

/** Edit item core fields */
router.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  const { name, batchNo, expiryDate, quantity } = req.body || {};
  const q = Number(quantity);
  if (!name || !batchNo || !expiryDate || !Number.isFinite(q) || q < 0) {
    return res.status(400).json({ error: "Invalid payload." });
  }
  db.run(
    `UPDATE items SET name=?, batchNo=?, expiryDate=?, quantity=? WHERE id=?`,
    [name.trim(), batchNo.trim(), expiryDate, q, id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: "Item not found." });
      res.json({ ok: true });
    }
  );
});

/** Delete item */
router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id." });
  db.run(`DELETE FROM items WHERE id=?`, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: "Item not found." });
    res.json({ ok: true });
  });
});

export default router;
