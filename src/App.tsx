import { useState, useRef, useCallback, useEffect } from 'react'
import './App.css'

interface Highlight {
  id: number
  start: number
  end: number
}

const SAMPLE_TEXT = `React 是一个用于构建用户界面的 JavaScript 库，由 Facebook 开发并维护。它采用组件化的开发方式，让代码更加模块化和可复用。React 使用虚拟 DOM 来提升渲染性能，仅更新真正发生变化的部分。

划词高亮是一种常见的文本注释功能，广泛应用于阅读器、文档编辑器和在线学习工具中。通过这种方式，用户可以标记重要内容，方便后续回顾和学习。选中文字后，该段文字会以高亮颜色显示，点击高亮区域可取消标注。

这是第三段示例文字，你可以在任意段落中划词高亮。多次选取不同区域会叠加显示多个高亮，点击已高亮的文字可以取消该处标注。试着选中这段话中的任意内容吧！`

function buildSegments(text: string, highlights: Highlight[]) {
  const marks = new Array(text.length).fill(false)
  const highlightIds = new Array(text.length).fill(-1)
  highlights.forEach((h) => {
    for (let i = h.start; i < h.end; i++) {
      marks[i] = true
      highlightIds[i] = h.id
    }
  })
  const segments: { text: string; highlighted: boolean; highlightId: number }[] = []
  let i = 0
  while (i < text.length) {
    const highlighted = marks[i]
    const highlightId = highlightIds[i]
    let j = i + 1
    while (j < text.length && marks[j] === highlighted && highlightIds[j] === highlightId) j++
    segments.push({ text: text.slice(i, j), highlighted, highlightId })
    i = j
  }
  return segments
}

// --- API helpers ---
function getToken() { return localStorage.getItem('token') }

async function apiFetch(path: string, options: RequestInit = {}) {
  const token = getToken()
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || res.statusText)
  }
  return res.json()
}

// --- Auth form ---
function AuthForm({ onAuth }: { onAuth: (token: string, username: string) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    try {
      const data = await apiFetch(`/api/${mode}`, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      })
      onAuth(data.token, data.username)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '请求失败')
    }
  }

  return (
    <div className="auth-container">
      <h1>{mode === 'login' ? '登录' : '注册'}</h1>
      <form onSubmit={handleSubmit} className="auth-form">
        <input
          placeholder="用户名"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="密码"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="error">{error}</p>}
        <button type="submit">{mode === 'login' ? '登录' : '注册'}</button>
      </form>
      <p className="switch">
        {mode === 'login' ? '没有账号？' : '已有账号？'}
        <button className="link-btn" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>
          {mode === 'login' ? '注册' : '登录'}
        </button>
      </p>
    </div>
  )
}

// --- Main app ---
function HighlightApp({ username, onLogout }: { username: string; onLogout: () => void }) {
  const [highlights, setHighlights] = useState<Highlight[]>([])
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    apiFetch('/api/highlights').then(setHighlights).catch(console.error)
  }, [])

  const handleMouseUp = useCallback(async () => {
    const selection = window.getSelection()
    if (!selection || selection.isCollapsed) return
    const range = selection.getRangeAt(0)
    const container = containerRef.current
    if (!container || !container.contains(range.commonAncestorContainer)) return
    const preRange = document.createRange()
    preRange.selectNodeContents(container)
    preRange.setEnd(range.startContainer, range.startOffset)
    const start = preRange.toString().length
    const end = start + range.toString().length
    if (start === end) return
    selection.removeAllRanges()
    try {
      const saved = await apiFetch('/api/highlights', {
        method: 'POST',
        body: JSON.stringify({ start, end }),
      })
      setHighlights((prev) => [...prev, saved])
    } catch (err) {
      console.error(err)
    }
  }, [])

  const removeHighlight = useCallback(async (id: number) => {
    try {
      await apiFetch(`/api/highlights/${id}`, { method: 'DELETE' })
      setHighlights((prev) => prev.filter((h) => h.id !== id))
    } catch (err) {
      console.error(err)
    }
  }, [])

  const clearAll = useCallback(async () => {
    try {
      await apiFetch('/api/highlights', { method: 'DELETE' })
      setHighlights([])
    } catch (err) {
      console.error(err)
    }
  }, [])

  const segments = buildSegments(SAMPLE_TEXT, highlights)

  return (
    <div className="app-container">
      <div className="header">
        <h1>划词高亮</h1>
        <div className="user-bar">
          <span>{username}</span>
          <button onClick={onLogout}>退出</button>
        </div>
      </div>
      <p className="tip">选中下方任意文字即可高亮，点击高亮文字可取消标注</p>
      <div className="text-container" ref={containerRef} onMouseUp={handleMouseUp}>
        {segments.map((seg, idx) =>
          seg.highlighted ? (
            <mark key={idx} className="highlight" onClick={() => removeHighlight(seg.highlightId)} title="点击取消高亮">
              {seg.text}
            </mark>
          ) : (
            <span key={idx}>{seg.text}</span>
          )
        )}
      </div>
      <div className="actions">
        <span className="count">已标注 {highlights.length} 处</span>
        {highlights.length > 0 && <button onClick={clearAll}>清除全部</button>}
      </div>
    </div>
  )
}

// --- Root ---
export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '')
  const [username, setUsername] = useState(() => localStorage.getItem('username') || '')

  function handleAuth(t: string, u: string) {
    localStorage.setItem('token', t)
    localStorage.setItem('username', u)
    setToken(t)
    setUsername(u)
  }

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    setToken('')
    setUsername('')
  }

  if (!token) return <AuthForm onAuth={handleAuth} />
  return <HighlightApp username={username} onLogout={handleLogout} />
}
