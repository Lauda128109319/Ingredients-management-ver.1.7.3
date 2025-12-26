const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'food-alert.db');

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) console.error(err.message);
  else initDb();
});

function initDb() {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password_hash TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS foods (
    id TEXT PRIMARY KEY,
    user_id INTEGER,
    name TEXT,
    qty REAL,
    expiry INTEGER,
    originalExpiry INTEGER
  )`);
}

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// --- API ---
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.get(`SELECT * FROM users WHERE username=?`, [username], async (err, user) => {
    if (!user) return res.status(401).json({ error: '失敗' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (ok) res.json({ message: '成功', user });
    else res.status(401).json({ error: '失敗' });
  });
});

app.listen(PORT, () => console.log('Server running on', PORT));
