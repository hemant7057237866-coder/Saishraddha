import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";
import { Server } from "socket.io";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("construction.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS rentals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    equipment TEXT NOT NULL,
    mode TEXT NOT NULL,
    units REAL NOT NULL,
    rate REAL NOT NULL,
    total REAL NOT NULL,
    date TEXT NOT NULL,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS site_expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    description TEXT,
    amount REAL NOT NULL,
    date TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });
  const PORT = 3000;

  app.use(express.json());

  // WebSocket Connection
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);
    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  // API Routes
  
  // Rentals
  app.get("/api/rentals", (req, res) => {
    const rentals = db.prepare("SELECT * FROM rentals ORDER BY date DESC").all();
    res.json(rentals);
  });

  app.post("/api/rentals", (req, res) => {
    const { equipment, mode, units, rate, date, notes } = req.body;
    const total = units * rate;
    const info = db.prepare(
      "INSERT INTO rentals (equipment, mode, units, rate, total, date, notes) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(equipment, mode, units, rate, total, date, notes);
    
    io.emit("data_update", { type: "rentals" });
    res.json({ id: info.lastInsertRowid, total });
  });

  app.put("/api/rentals/:id", (req, res) => {
    const { id } = req.params;
    const { equipment, mode, units, rate, date, notes } = req.body;
    const total = units * rate;
    db.prepare(
      "UPDATE rentals SET equipment = ?, mode = ?, units = ?, rate = ?, total = ?, date = ?, notes = ? WHERE id = ?"
    ).run(equipment, mode, units, rate, total, date, notes, id);
    
    io.emit("data_update", { type: "rentals" });
    res.json({ success: true });
  });

  app.delete("/api/rentals/:id", (req, res) => {
    db.prepare("DELETE FROM rentals WHERE id = ?").run(req.params.id);
    io.emit("data_update", { type: "rentals" });
    res.json({ success: true });
  });

  // Site Expenses
  app.get("/api/site-expenses", (req, res) => {
    const expenses = db.prepare("SELECT * FROM site_expenses ORDER BY date DESC").all();
    res.json(expenses);
  });

  app.post("/api/site-expenses", (req, res) => {
    const { category, description, amount, date } = req.body;
    const info = db.prepare(
      "INSERT INTO site_expenses (category, description, amount, date) VALUES (?, ?, ?, ?)"
    ).run(category, description, amount, date);
    
    io.emit("data_update", { type: "expenses" });
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/site-expenses/:id", (req, res) => {
    const { id } = req.params;
    const { category, description, amount, date } = req.body;
    db.prepare(
      "UPDATE site_expenses SET category = ?, description = ?, amount = ?, date = ? WHERE id = ?"
    ).run(category, description, amount, date, id);
    
    io.emit("data_update", { type: "expenses" });
    res.json({ success: true });
  });

  app.delete("/api/site-expenses/:id", (req, res) => {
    db.prepare("DELETE FROM site_expenses WHERE id = ?").run(req.params.id);
    io.emit("data_update", { type: "expenses" });
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
