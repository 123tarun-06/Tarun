import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { db, initDb } from "./db.js";
import itemsRouter from "./routes/items.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

initDb();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// API routes
app.use("/api/items", itemsRouter);

// Health
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// 404 for API (let frontend handle other routes)
app.use("/api/*", (_req, res) => res.status(404).json({ error: "Not found" }));

app.listen(PORT, () => {
  console.log(`✅ SHREE TARUN AGENCY running at http://localhost:${PORT}`);
});
