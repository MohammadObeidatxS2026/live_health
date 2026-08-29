import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function formatTime(value) {
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function App() {
  const [current, setCurrent] = useState(null)
  const [history, setHistory] = useState([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    fetch(`${API_URL}/api/readings/recent`).then((response) => response.json()).then(setHistory).catch(() => {})
    const socket = new WebSocket(API_URL.replace('http', 'ws') + '/ws/metrics')
    socket.onopen = () => setConnected(true)
    socket.onclose = () => setConnected(false)
    socket.onmessage = (event) => {
      const reading = JSON.parse(event.data)
      setCurrent(reading)
      setHistory((items) => [reading, ...items.filter((item) => item.id !== reading.id)].slice(0, 10))
    }
    return () => socket.close()
  }, [])

  const warnings = history.filter((reading) => reading.status === 'warning')
  const value = current?.cpu_percent ?? 0
  const status = current?.status ?? 'waiting'

  return <main className="shell">
    <header className="topbar">
      <div className="brand"><span className="brand-mark">◒</span><span>NODEWATCH</span></div>
      <div className="connection"><span className={`dot ${connected ? 'online' : ''}`} /> {connected ? 'LIVE STREAM' : 'CONNECTING'}</div>
    </header>
    <section className="intro">
      <div><p className="eyebrow">HOST PERFORMANCE / LOCAL NODE</p><h1>Server health,<br /><em>at a glance.</em></h1></div>
      <p className="intro-copy">A live pulse check for your machine. Readings are captured every two seconds and kept in your local history.</p>
    </section>
    <section className="metrics-grid">
      <article className={`hero-metric ${status}`}><div className="metric-label"><span>CPU UTILIZATION</span><span className="live-pill">{status.toUpperCase()}</span></div><div className="metric-value">{value.toFixed(1)}<small>%</small></div><div className="meter"><span style={{ width: `${Math.min(value, 100)}%` }} /></div><div className="metric-foot"><span>Warning threshold</span><strong>75%</strong></div></article>
      <article className="summary"><p className="eyebrow">SIGNAL SUMMARY</p><div className="summary-row"><span>Samples captured</span><strong>{history.length}</strong></div><div className="summary-row"><span>Active warnings</span><strong className={warnings.length ? 'warning-text' : ''}>{warnings.length}</strong></div><div className="summary-row"><span>Last reading</span><strong>{current ? formatTime(current.recorded_at) : '--:--:--'}</strong></div></article>
    </section>
    <section className="lower-grid"><article className="panel"><div className="panel-head"><div><p className="eyebrow">RECENT TELEMETRY</p><h2>Last 10 readings</h2></div><span className="count">{history.length} / 10</span></div>{history.length ? <div className="reading-list">{history.map((reading) => <div className="reading" key={reading.id}><span className={`reading-status ${reading.status}`} /><span className="reading-time">{formatTime(reading.recorded_at)}</span><span className="reading-bar"><span style={{ width: `${Math.min(reading.cpu_percent, 100)}%` }} /></span><strong>{reading.cpu_percent.toFixed(1)}%</strong></div>)}</div> : <div className="empty">Waiting for the first reading...</div>}</article><article className="panel warnings-panel"><div className="panel-head"><div><p className="eyebrow">ATTENTION REQUIRED</p><h2>Warning log</h2></div><span className="alert-icon">!</span></div>{warnings.length ? <div className="warning-list">{warnings.map((reading) => <div className="warning" key={reading.id}><span className="warning-icon">!</span><div><strong>CPU spike detected</strong><span>{formatTime(reading.recorded_at)} · {reading.cpu_percent.toFixed(1)}% utilization</span></div></div>)}</div> : <div className="empty quiet">No warnings in the current window.</div>}</article></section>
    <footer><span>NODEWATCH / LOCAL OBSERVABILITY</span><span>Thresholds can be tuned in the backend</span></footer>
  </main>
}

createRoot(document.getElementById('root')).render(<App />)
