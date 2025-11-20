const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const Database = require("better-sqlite3");

const app = express();
const PORT = 3000;

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- Database setup ---
const db = new Database("league.db");

// Create tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS players (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS rounds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL,
    week INTEGER NOT NULL,
    points INTEGER NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    UNIQUE(player_id, week),
    FOREIGN KEY(player_id) REFERENCES players(id) ON DELETE CASCADE
  );
`);

// --- Routes ---

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Beastooth League API running" });
});

// Get all players (no passwords)
app.get("/api/players", (req, res) => {
  const stmt = db.prepare(`
    SELECT id, username, display_name, created_at
    FROM players
    ORDER BY id ASC
  `);
  const players = stmt.all();
  res.json(players);
});

// Get single player (no password)
app.get("/api/players/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid player id" });
  }

  const stmt = db.prepare(`
    SELECT id, username, display_name, created_at
    FROM players
    WHERE id = ?
  `);
  const player = stmt.get(id);

  if (!player) {
    return res.status(404).json({ error: "Player not found" });
  }

  res.json(player);
});

// Create a new player (registration)
app.post("/api/players", async (req, res) => {
  try {
    const { username, displayName, password } = req.body;

    if (!username || !displayName || !password) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // 🔐 Password rules: at least 7 chars and at least 1 special character
    const hasMinLength = password.length >= 7;
    const hasSpecialChar = /[^A-Za-z0-9]/.test(password);

    if (!hasMinLength || !hasSpecialChar) {
      return res.status(400).json({
        error:
          "Password must be at least 7 characters long and contain at least one special character."
      });
    }


    // Check if username exists (case-insensitive)
    const existing = db
      .prepare("SELECT id FROM players WHERE LOWER(username) = LOWER(?)")
      .get(username);

    if (existing) {
      return res.status(409).json({ error: "Username already taken" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const insert = db.prepare(`
      INSERT INTO players (username, display_name, password_hash)
      VALUES (?, ?, ?)
    `);

    const result = insert.run(username, displayName, passwordHash);

    res.status(201).json({
      id: result.lastInsertRowid,
      username,
      displayName
    });
  } catch (err) {
    console.error("Error creating player:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Missing username or password" });
    }

    const player = db
      .prepare(
        "SELECT id, username, display_name, password_hash FROM players WHERE LOWER(username) = LOWER(?)"
      )
      .get(username);

    if (!player) {
      // Don’t reveal which part is wrong
      return res.status(401).json({ error: "Invalid username or password" });
    }

    const ok = await bcrypt.compare(password, player.password_hash);

    if (!ok) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    // For now we just return basic player info (no token yet)
    res.json({
      id: player.id,
      username: player.username,
      displayName: player.display_name
    });
  } catch (err) {
    console.error("Error during login:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete a player
app.delete("/api/players/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid player id" });
  }

  const del = db.prepare("DELETE FROM players WHERE id = ?");
  const result = del.run(id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Player not found" });
  }

  res.status(204).send();
});

// --- Start server ---
app.listen(PORT, () => {
  console.log(`Beastooth League API listening on http://localhost:${PORT}`);
});