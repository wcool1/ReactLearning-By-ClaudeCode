const express = require('express')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Database = require('better-sqlite3')

const app = express()
const db = new Database('highlights.db')
const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production'

app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json())

// --- DB setup ---
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS highlights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    start INTEGER NOT NULL,
    end INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`)

// --- Auth middleware ---
function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'No token' })
  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'Invalid token' })
  }
}

// --- Auth routes ---
app.post('/api/register', (req, res) => {
  const { username, password } = req.body
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' })
  const hash = bcrypt.hashSync(password, 10)
  try {
    const stmt = db.prepare('INSERT INTO users (username, password) VALUES (?, ?)')
    const result = stmt.run(username, hash)
    const token = jwt.sign({ id: result.lastInsertRowid, username }, JWT_SECRET, { expiresIn: '7d' })
    res.json({ token, username })
  } catch {
    res.status(409).json({ error: 'Username already taken' })
  }
})

app.post('/api/login', (req, res) => {
  const { username, password } = req.body
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ error: 'Invalid credentials' })
  const token = jwt.sign({ id: user.id, username }, JWT_SECRET, { expiresIn: '7d' })
  res.json({ token, username })
})

// --- Highlights routes ---
app.get('/api/highlights', auth, (req, res) => {
  const rows = db.prepare('SELECT id, start, end FROM highlights WHERE user_id = ?').all(req.user.id)
  res.json(rows)
})

app.post('/api/highlights', auth, (req, res) => {
  const { start, end } = req.body
  const result = db.prepare('INSERT INTO highlights (user_id, start, end) VALUES (?, ?, ?)').run(req.user.id, start, end)
  res.json({ id: result.lastInsertRowid, start, end })
})

app.delete('/api/highlights/:id', auth, (req, res) => {
  db.prepare('DELETE FROM highlights WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id)
  res.json({ ok: true })
})

app.delete('/api/highlights', auth, (req, res) => {
  db.prepare('DELETE FROM highlights WHERE user_id = ?').run(req.user.id)
  res.json({ ok: true })
})

app.listen(3001, () => console.log('Server running at http://localhost:3001'))
