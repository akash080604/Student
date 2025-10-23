// server.js
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`Server running on port ${PORT}`));


// Middleware
app.use(express.json());
app.use(express.static("public"));

// Connect to SQLite database
const db = new sqlite3.Database("./database.db", (err) => {
  if (err) console.error("Error opening database:", err);
  else {
    db.run(`CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      rollno TEXT UNIQUE,
      subject TEXT
    )`);
  }
});

// Add new student
app.post("/add", (req, res) => {
  const { name, rollno, subject } = req.body;
  db.run(`INSERT INTO students (name, rollno, subject) VALUES (?, ?, ?)`,
    [name, rollno, subject],
    function (err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ message: "Student added successfully!" });
    });
});

// Search student by rollno or name
app.get("/search", (req, res) => {
  const query = req.query.q;
  db.all(
    `SELECT * FROM students WHERE rollno LIKE ? OR name LIKE ?`,
    [`%${query}%`, `%${query}%`],
    (err, rows) => {
      if (err) return res.status(400).json({ error: err.message });
      res.json(rows);
    }
  );
});

// View all students
app.get("/all", (req, res) => {
  db.all(`SELECT * FROM students`, [], (err, rows) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json(rows);
  });
});

// Start server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
