'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import { useARIAStore } from '@/store/ariaStore'
import { useCalendar } from '@/hooks/useCalendar'
import EventModal from '@/components/calendar/EventModal'
import ARIAVoice from '@/components/voice/ARIAVoice'
import { n8nAPI } from '@/services/n8n'

const LANGUAGES = ['Hindi','English','Marathi','Gujarati','Tamil','Bengali','Telugu']
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAYS = ['SUN','MON','TUE','WED','THU','FRI','SAT']

const EVENT_META: Record<string, { icon: string; color: string; glow: string }> = {
  festival: { icon: '🎊', color: '#f97316', glow: 'rgba(249,115,22,0.5)' },
  vrat:     { icon: '🙏', color: '#fbbf24', glow: 'rgba(251,191,36,0.5)' },
  exam:     { icon: '📚', color: '#a78bfa', glow: 'rgba(167,139,250,0.5)' },
  birthday: { icon: '🎂', color: '#f472b6', glow: 'rgba(244,114,182,0.5)' },
  muhurt:   { icon: '⭐', color: '#34d399', glow: 'rgba(52,211,153,0.5)' },
  normal:   { icon: '',   color: '#94a3b8', glow: 'rgba(148,163,184,0.2)' },
}

// ── LIVE CLOCK ─────────────────────────────────────────────
function LiveClock() {
  const [time, setTime] = useState('')
  const [date, setDate] = useState('')
  useEffect(() => {
    const update = () => {
      const now = new Date()
      setTime(now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Calcutta' }))
      setDate(now.toLocaleDateString('hi-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Calcutta' }))
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 20, fontWeight: 900, fontFamily: '"Orbitron",monospace', background: 'linear-gradient(90deg,#00e5c8,#7c6fff,#f97316)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: 4 }}>{time}</div>
      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', letterSpacing: 2, marginTop: 2 }}>{date}</div>
    </div>
  )
}

// ── 3D UNIVERSE BACKGROUND ────────────────────────────────
function UniverseBG({ isDark }: { isDark: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    const ctx = c.getContext('2d')!
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight }
    resize()
    window.addEventListener('resize', resize)

    // Stars
    const stars = Array.from({ length: 300 }, () => ({
      x: Math.random(), y: Math.random(),
      z: Math.random(),
      vz: Math.random() * 0.002 + 0.001,
      hue: Math.random() * 60 + 200,
      size: Math.random() * 2 + 0.5,
    }))

    // Nebula clouds
    const nebulae = Array.from({ length: 5 }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 200 + 100,
      hue: Math.random() * 360,
      opacity: Math.random() * 0.15 + 0.05,
    }))

    // Floating particles
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 0.5, hue: Math.random() * 360,
      opacity: Math.random() * 0.6 + 0.1,
    }))

    let t = 0, id: number
    const draw = () => {
      t += 0.008
      const W = c.width, H = c.height

      // Background
      const bg = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.max(W,H))
      if (isDark) {
        bg.addColorStop(0, '#080820')
        bg.addColorStop(0.5, '#04041a')
        bg.addColorStop(1, '#020210')
      } else {
        bg.addColorStop(0, '#e8eaf6')
        bg.addColorStop(0.5, '#c5cae9')
        bg.addColorStop(1, '#9fa8da')
      }
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, W, H)

      // Nebulae
      nebulae.forEach(n => {
        const g = ctx.createRadialGradient(n.x*W, n.y*H, 0, n.x*W, n.y*H, n.r)
        g.addColorStop(0, `hsla(${n.hue},70%,${isDark?50:40}%,${n.opacity})`)
        g.addColorStop(1, 'transparent')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(n.x*W, n.y*H, n.r, 0, Math.PI*2)
        ctx.fill()
      })

      // 3D star field
      stars.forEach(s => {
        s.z -= s.vz
        if (s.z <= 0) { s.z = 1; s.x = Math.random(); s.y = Math.random() }
        const px = (s.x - 0.5) / s.z * W + W/2
        const py = (s.y - 0.5) / s.z * H + H/2
        const r = (1 - s.z) * s.size * 3
        const op = (1 - s.z) * 0.9
        if (px < 0 || px > W || py < 0 || py > H) return
        ctx.beginPath()
        ctx.arc(px, py, Math.max(0.3, r), 0, Math.PI*2)
        ctx.fillStyle = `hsla(${s.hue + t*10},80%,${isDark?85:40}%,${op})`
        ctx.fill()
        // Star streak
        if (r > 1) {
          ctx.beginPath()
          ctx.moveTo(px, py)
          ctx.lineTo(px - s.vx * 20 / s.z, py - s.vy * 20 / s.z)
          ctx.strokeStyle = `hsla(${s.hue},80%,85%,${op*0.3})`
          ctx.lineWidth = r * 0.5
          ctx.stroke()
        }
      })

      // Floating particles with connections
      particles.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0 || p.x > W) p.vx *= -1
        if (p.y < 0 || p.y > H) p.vy *= -1
        p.hue = (p.hue + 0.3) % 360

        particles.slice(i+1, i+5).forEach(q => {
          const d = Math.hypot(p.x-q.x, p.y-q.y)
          if (d < 120) {
            ctx.beginPath()
            ctx.strokeStyle = `hsla(${p.hue},70%,60%,${0.12*(1-d/120)})`
            ctx.lineWidth = 0.5
            ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke()
          }
        })

        const g = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4)
        g.addColorStop(0,`hsla(${p.hue},90%,70%,${p.opacity})`)
        g.addColorStop(1,'transparent')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(p.x,p.y,p.r*4,0,Math.PI*2)
        ctx.fill()
      })

      // Rotating galaxy ring
      ctx.save()
      ctx.translate(W/2, H/2)
      ctx.rotate(t*0.05)
      for (let i = 0; i < 3; i++) {
        const r2 = Math.min(W,H) * (0.35 + i * 0.08)
        ctx.beginPath()
        ctx.ellipse(0, 0, r2, r2*0.25, Math.PI/6*i, 0, Math.PI*2)
        ctx.strokeStyle = `rgba(124,111,255,${0.04 - i*0.01})`
        ctx.lineWidth = 60 - i*15
        ctx.stroke()
      }
      ctx.restore()

      id = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', resize) }
  }, [isDark])

  return <canvas ref={ref} style={{ position: 'fixed', inset: 0, zIndex: 0 }} />
}

// ── ADD EVENT MODAL ───────────────────────────────────────
function AddEventModal({ date, onClose, isDark }: { date: string, onClose: () => void, isDark: boolean }) {
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('10:00')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleAdd = async () => {
    if (!title.trim()) { setError('Event title daalo!'); return }
    setLoading(true); setError('')
    try {
      const dateObj = new Date(date + 'T12:00:00')
      const formatted = dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
      await n8nAPI.addEvent(`${formatted} ${time} baje "${title}" event hai`)
      setSuccess(true)
      setTimeout(() => { onClose(); window.location.reload() }, 2000)
    } catch {
      setError('Event add nahi hua — n8n running hai?')
    } finally { setLoading(false) }
  }

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(4,4,26,0.92)', backdropFilter: 'blur(20px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div onClick={e => e.stopPropagation()} style={{ width: 420, borderRadius: 24, padding: 28, background: isDark ? 'linear-gradient(135deg,rgba(15,15,40,0.99),rgba(8,8,24,0.99))' : 'linear-gradient(135deg,rgba(240,240,255,0.99),rgba(220,220,245,0.99))', border: '1px solid rgba(124,111,255,0.4)', boxShadow: '0 0 60px rgba(124,111,255,0.3)', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.1)', border: 'none', color: isDark ? 'white' : '#333', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', fontSize: 16 }}>✕</button>

        <div style={{ fontSize: 32, marginBottom: 8 }}>📅</div>
        <div style={{ fontSize: 20, fontWeight: 900, color: '#7c6fff', marginBottom: 4, fontFamily: 'Cinzel,serif' }}>Event Add Karo</div>
        <div style={{ fontSize: 12, color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.5)', marginBottom: 20 }}>
          {new Date(date + 'T12:00:00').toLocaleDateString('hi-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </div>

        {success ? (
          <div style={{ textAlign: 'center', padding: 24 }}>
            <div style={{ fontSize: 48 }}>✅</div>
            <div style={{ color: '#34d399', fontWeight: 800, marginTop: 12 }}>Event Add Ho Gaya!</div>
            <div style={{ fontSize: 12, color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.5)', marginTop: 8 }}>Calendar + Email notification bheja gaya!</div>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)', marginBottom: 8, letterSpacing: 1 }}>EVENT TITLE</div>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Doctor Appointment, Meeting..."
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
                style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: `1px solid ${error ? '#ef4444' : 'rgba(124,111,255,0.3)'}`, background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', color: isDark ? 'white' : '#111', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)', marginBottom: 8, letterSpacing: 1 }}>TIME</div>
              <input
                type="time"
                value={time}
                onChange={e => setTime(e.target.value)}
                style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid rgba(124,111,255,0.3)', background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', color: isDark ? 'white' : '#111', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            {error && <div style={{ color: '#ef4444', fontSize: 12, marginBottom: 12 }}>⚠️ {error}</div>}

            <button onClick={handleAdd} disabled={loading} style={{ width: '100%', padding: '14px', borderRadius: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontSize: 14, fontWeight: 800, letterSpacing: 1, background: 'linear-gradient(135deg,#7c6fff,#f97316)', color: 'white', boxShadow: '0 0 20px rgba(124,111,255,0.4)', opacity: loading ? 0.7 : 1 }}>
              {loading ? '⏳ Adding...' : '✨ ADD TO CALENDAR'}
            </button>

            <div style={{ marginTop: 12, fontSize: 11, color: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.4)', textAlign: 'center' }}>
              Google Calendar mein add hoga + Email notification aayegi
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ── DAY CELL ──────────────────────────────────────────────
function DayCell({ day, isToday, onClick, isDark }: any) {
  const [hovered, setHovered] = useState(false)
  const primary = day?.eventTypes?.[0] || 'normal'
  const meta = EVENT_META[primary] || EVENT_META.normal
  const num = new Date((day?.date || '') + 'T12:00:00').getDate()
  if (!day) return <div style={{ minHeight: 110 }} />

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        minHeight: 110, borderRadius: 16, padding: '10px 12px',
        cursor: 'pointer', position: 'relative', overflow: 'hidden',
        border: `1px solid ${isToday ? meta.color : hovered ? meta.color + '88' : isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
        background: hovered
          ? `linear-gradient(135deg,${meta.glow},${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.8)'})`
          : isToday
            ? `linear-gradient(135deg,${meta.glow},${isDark ? 'rgba(4,4,26,0.9)' : 'rgba(255,255,255,0.95)'})`
            : isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.5)',
        boxShadow: isToday
          ? `0 0 24px ${meta.glow}, inset 0 0 24px ${meta.glow}`
          : hovered ? `0 0 18px ${meta.glow}, 0 8px 32px rgba(0,0,0,0.3)` : 'none',
        transform: hovered ? 'scale(1.05) translateY(-3px)' : 'scale(1)',
        transition: 'all 0.25s cubic-bezier(0.34,1.56,0.64,1)',
        zIndex: hovered ? 5 : 1,
      }}
    >
      {/* Shimmer */}
      {hovered && <div style={{ position: 'absolute', inset: 0, borderRadius: 16, background: 'linear-gradient(135deg,rgba(255,255,255,0.08),transparent)', pointerEvents: 'none' }} />}

      {/* Date */}
      <div style={{ fontSize: 18, fontWeight: 800, fontFamily: 'Cinzel,Georgia,serif', color: isToday ? meta.color : hovered ? (isDark ? '#fff' : '#111') : isDark ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.8)', textShadow: isToday ? `0 0 12px ${meta.color}` : 'none', lineHeight: 1 }}>{num}</div>

      {/* Tithi */}
      {day.tithi && day.tithi !== 'N/A' && (
        <div style={{ fontSize: 8, color: '#fbbf24', marginTop: 3, fontFamily: 'serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', letterSpacing: 0.3 }}>{day.tithi}</div>
      )}

      {/* Festival */}
      {day.festival && day.festival !== 'N/A' && (
        <div style={{ fontSize: 7, color: meta.color, marginTop: 2, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{day.festival}</div>
      )}

      {/* Events */}
      {day.events?.slice(0, 2).map((e: any, i: number) => (
        <div key={i} style={{ fontSize: 7, color: isDark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.55)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>• {e.title}</div>
      ))}

      {/* Icons */}
      <div style={{ position: 'absolute', bottom: 6, left: 8, display: 'flex', gap: 2, fontSize: 13 }}>
        {day.eventTypes?.filter((t: string) => t !== 'normal').map((t: string, i: number) => (
          <span key={i} style={{ filter: `drop-shadow(0 0 4px ${EVENT_META[t]?.glow})` }}>{EVENT_META[t]?.icon}</span>
        ))}
      </div>

      {/* Today pulse */}
      {isToday && (
        <div style={{ position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: '50%', background: meta.color, boxShadow: `0 0 8px ${meta.color}, 0 0 16px ${meta.color}`, animation: 'pulse 2s infinite' }} />
      )}

      {/* Vrat bar */}
      {day.vrat && day.vrat !== 'N/A' && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: 3, height: '100%', borderRadius: '16px 0 0 16px', background: 'linear-gradient(180deg,#fbbf24,#f97316)', boxShadow: '2px 0 8px rgba(251,191,36,0.5)' }} />
      )}

      {/* Festival glow pulse */}
      {primary === 'festival' && (
        <div style={{ position: 'absolute', inset: 0, borderRadius: 16, background: `radial-gradient(circle at center,${meta.glow},transparent)`, animation: 'festPulse 3s ease-in-out infinite', pointerEvents: 'none' }} />
      )}
    </div>
  )
}

// ── QUICK MIC BAR ─────────────────────────────────────────
function QuickMicBar({ isDark }: { isDark: boolean }) {
  const [listening, setListening] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [response, setResponse] = useState('')
  const { language } = useARIAStore()

  const speak = (text: string) => {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'; u.rate = 0.85
    window.speechSynthesis.speak(u)
  }

  const startListening = () => {
    const SR = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
    if (!SR) { setResponse('Chrome browser use karo voice ke liye!'); return }
    const r = new SR()
    r.lang = language === 'hindi' ? 'hi-IN' : 'en-IN'
    r.onstart = () => { setListening(true); setResponse('') }
    r.onresult = async (e: any) => {
      const spoken = e.results[0][0].transcript
      setTranscript(spoken); setListening(false); setProcessing(true)
      try {
        // Check if it's an event add command
        const isEvent = spoken.toLowerCase().includes('add') || spoken.toLowerCase().includes('baje') ||
          spoken.toLowerCase().includes('meeting') || spoken.toLowerCase().includes('event') ||
          spoken.toLowerCase().includes('reminder') || spoken.toLowerCase().includes('schedule')

        if (isEvent) {
          await n8nAPI.addEvent(spoken)
          const msg = 'Event add ho gaya! Calendar mein save kar diya.'
          setResponse(msg); speak(msg)
        } else {
          const res = await n8nAPI.voiceCommand(spoken, language)
          const msg = res.response || 'ARIA ne suna!'
          setResponse(msg); speak(msg)
        }
      } catch { setResponse('n8n se connect nahi ho paya!') }
      finally { setProcessing(false) }
    }
    r.onerror = () => { setListening(false); setResponse('Voice capture failed!') }
    r.onend = () => setListening(false)
    r.start()
  }

  return (
    <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      {/* Response bubble */}
      {(transcript || response) && (
        <div style={{ background: isDark ? 'rgba(10,10,30,0.95)' : 'rgba(255,255,255,0.95)', border: '1px solid rgba(124,111,255,0.3)', borderRadius: 16, padding: '10px 16px', maxWidth: 340, backdropFilter: 'blur(20px)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
          {transcript && <div style={{ fontSize: 11, color: 'rgba(124,111,255,0.8)', marginBottom: 4 }}>🗣 "{transcript}"</div>}
          {response && <div style={{ fontSize: 12, color: isDark ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.8)', lineHeight: 1.5 }}>🤖 {response}</div>}
        </div>
      )}

      {/* Mic button */}
      <button
        onClick={startListening}
        disabled={listening || processing}
        style={{
          width: 60, height: 60, borderRadius: '50%', border: 'none',
          cursor: listening ? 'not-allowed' : 'pointer',
          fontSize: 24,
          background: listening
            ? 'linear-gradient(135deg,#ef4444,#dc2626)'
            : processing
              ? 'linear-gradient(135deg,#f97316,#fbbf24)'
              : 'linear-gradient(135deg,#7c6fff,#f97316)',
          boxShadow: listening
            ? '0 0 0 8px rgba(239,68,68,0.2), 0 0 30px rgba(239,68,68,0.5)'
            : '0 0 0 4px rgba(124,111,255,0.2), 0 0 20px rgba(124,111,255,0.4)',
          transform: listening ? 'scale(1.1)' : 'scale(1)',
          transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)',
          animation: listening ? 'micPulse 1s infinite' : 'none'
        }}
      >
        {listening ? '⏹' : processing ? '⏳' : '🎙️'}
      </button>
      <div style={{ fontSize: 9, color: isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)', letterSpacing: 2 }}>
        {listening ? 'LISTENING...' : processing ? 'PROCESSING...' : 'ARIA VOICE'}
      </div>
    </div>
  )
}

// ── MAIN PAGE ─────────────────────────────────────────────
export default function Home() {
  const { language, setLanguage, currentMonth, currentYear, calendarData, isLoading, selectedDay, isModalOpen, setModalOpen } = useARIAStore()
  const { loadMonthData, goToPrevMonth, goToNextMonth, goToToday } = useCalendar()
  const [isDark, setIsDark] = useState(true)
  const [addEventDate, setAddEventDate] = useState<string | null>(null)

  useEffect(() => { loadMonthData() }, [currentMonth, currentYear])

  const today = new Date().toISOString().split('T')[0]
  const firstDay = new Date(currentYear, currentMonth, 1).getDay()
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()

  const cells: any[] = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    cells.push(calendarData[ds] || { date: ds, events: [], eventTypes: ['normal'], hasConflict: false })
  }

  const handleDayClick = (day: any) => {
    if (!day) return
    useARIAStore.getState().setSelectedDate(day.date, day)
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;900&family=Rajdhani:wght@400;600;700&family=Orbitron:wght@400;700;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        body{background:${isDark ? '#04041a' : '#dde1f0'};color:${isDark ? 'white' : '#111'};font-family:'Rajdhani',sans-serif;overflow-x:hidden}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(1.4)}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        @keyframes festPulse{0%,100%{opacity:0}50%{opacity:1}}
        @keyframes micPulse{0%,100%{box-shadow:0 0 0 4px rgba(239,68,68,0.3),0 0 20px rgba(239,68,68,0.5)}50%{box-shadow:0 0 0 12px rgba(239,68,68,0.1),0 0 40px rgba(239,68,68,0.7)}}
        @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes orbitSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:rgba(124,111,255,0.4);border-radius:2px}
        input[type=time]::-webkit-calendar-picker-indicator{filter:${isDark ? 'invert(1)' : 'none'};opacity:0.5}
      `}</style>

      {/* 3D Universe Background */}
      <UniverseBG isDark={isDark} />

      <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh', paddingBottom: 100 }}>

        {/* ── NAV ── */}
        <nav style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 28px',
          background: isDark ? 'rgba(4,4,26,0.75)' : 'rgba(220,220,245,0.85)',
          backdropFilter: 'blur(24px)',
          borderBottom: `1px solid ${isDark ? 'rgba(124,111,255,0.15)' : 'rgba(0,0,0,0.1)'}`,
          position: 'sticky', top: 0, zIndex: 50,
          boxShadow: isDark ? '0 4px 32px rgba(0,0,0,0.4)' : '0 4px 32px rgba(0,0,0,0.1)'
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ position: 'relative', width: 46, height: 46 }}>
              {/* Orbit ring */}
              <div style={{ position: 'absolute', inset: -4, borderRadius: '50%', border: '1px solid rgba(124,111,255,0.4)', animation: 'orbitSpin 4s linear infinite' }}>
                <div style={{ position: 'absolute', top: -3, left: '50%', transform: 'translateX(-50%)', width: 6, height: 6, borderRadius: '50%', background: '#7c6fff', boxShadow: '0 0 8px #7c6fff' }} />
              </div>
              <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'linear-gradient(135deg,#f97316,#7c3aed,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, boxShadow: '0 0 24px rgba(124,111,255,0.6)', animation: 'float 3s ease-in-out infinite' }}>🌅</div>
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 900, fontFamily: '"Orbitron",serif', background: 'linear-gradient(90deg,#f97316,#a78bfa,#06b6d4,#fbbf24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: 3 }}>ARIA 3.0</div>
              <div style={{ fontSize: 9, color: isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.4)', letterSpacing: 3 }}>YOUR LIFE'S SECOND BRAIN</div>
            </div>
          </div>

          {/* Center — Clock */}
          <LiveClock />

          {/* Right */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Theme toggle */}
            <button
              onClick={() => setIsDark(!isDark)}
              style={{ width: 36, height: 36, borderRadius: '50%', border: `1px solid ${isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)'}`, background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >{isDark ? '☀️' : '🌙'}</button>

            {/* Legend */}
            <div style={{ display: 'flex', gap: 10, fontSize: 11, color: isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.5)' }}>
              {Object.entries(EVENT_META).filter(([k]) => k !== 'normal').map(([k, v]) => (
                <span key={k} style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                  <span style={{ filter: `drop-shadow(0 0 3px ${v.glow})` }}>{v.icon}</span>
                  <span style={{ textTransform: 'capitalize', letterSpacing: 0.5 }}>{k}</span>
                </span>
              ))}
            </div>

            {/* Language */}
            <select
              value={language}
              onChange={e => setLanguage(e.target.value)}
              style={{ background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', border: `1px solid ${isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)'}`, borderRadius: 8, padding: '6px 10px', color: isDark ? 'white' : '#111', fontSize: 12, outline: 'none', cursor: 'pointer', fontFamily: 'Rajdhani,sans-serif' }}
            >
              {LANGUAGES.map(l => <option key={l} value={l.toLowerCase()} style={{ background: isDark ? '#1a1a3e' : '#e8eaf6' }}>{l}</option>)}
            </select>

            {/* Live dot */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 8px #4ade80', animation: 'pulse 2s infinite' }} />
              <span style={{ fontSize: 11, color: '#4ade80', letterSpacing: 2 }}>LIVE</span>
            </div>
          </div>
        </nav>

        {/* ── CALENDAR HEADER ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, padding: '20px 32px 12px' }}>
          <button onClick={goToPrevMonth}
            onMouseEnter={e => { (e.target as any).style.background = 'rgba(124,111,255,0.25)'; (e.target as any).style.borderColor = '#7c6fff' }}
            onMouseLeave={e => { (e.target as any).style.background = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'; (e.target as any).style.borderColor = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)' }}
            style={{ width: 44, height: 44, borderRadius: '50%', background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'}`, color: isDark ? 'white' : '#111', fontSize: 22, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >‹</button>

          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: 44, fontWeight: 900, fontFamily: '"Orbitron",Cinzel,serif', background: 'linear-gradient(90deg,#fbbf24,#f97316,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: 6, lineHeight: 1 }}>{MONTHS[currentMonth]}</h2>
            <div style={{ fontSize: 16, color: isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.4)', fontFamily: 'Orbitron,serif', letterSpacing: 8, marginTop: 4 }}>{currentYear}</div>
            <button onClick={goToToday} style={{ marginTop: 8, fontSize: 10, color: '#f97316', background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: 20, padding: '3px 14px', cursor: 'pointer', letterSpacing: 2 }}>TODAY</button>
          </div>

          <button onClick={goToNextMonth}
            onMouseEnter={e => { (e.target as any).style.background = 'rgba(124,111,255,0.25)'; (e.target as any).style.borderColor = '#7c6fff' }}
            onMouseLeave={e => { (e.target as any).style.background = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'; (e.target as any).style.borderColor = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)' }}
            style={{ width: 44, height: 44, borderRadius: '50%', background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'}`, color: isDark ? 'white' : '#111', fontSize: 22, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >›</button>
        </div>

        {/* ── DAY HEADERS ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', padding: '0 20px', gap: 6, marginBottom: 6 }}>
          {DAYS.map((d, i) => (
            <div key={d} style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, letterSpacing: 2, padding: '8px 0', color: i === 0 ? '#f97316' : i === 6 ? '#a78bfa' : isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.4)', fontFamily: 'Orbitron,sans-serif' }}>{d}</div>
          ))}
        </div>

        {/* ── CALENDAR GRID ── */}
        <div style={{ padding: '0 20px 20px' }}>
          {isLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400, flexDirection: 'column', gap: 16 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', border: '3px solid rgba(124,111,255,0.3)', borderTopColor: '#7c6fff', animation: 'spin 1s linear infinite' }} />
              <div style={{ fontSize: 12, color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)', letterSpacing: 3 }}>LOADING UNIVERSE...</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6 }}>
              {cells.map((day, i) => (
                <DayCell
                  key={i} day={day}
                  isToday={day?.date === today}
                  isDark={isDark}
                  onClick={() => handleDayClick(day)}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── FOOTER ── */}
        <div style={{ textAlign: 'center', padding: '8px 24px 80px', fontSize: 10, color: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.3)', letterSpacing: 3, fontFamily: 'Orbitron,sans-serif' }}>
          ARIA 3.0 — GROQ AI + N8N + SUPABASE + GOOGLE CALENDAR
        </div>
      </div>

      {/* ── FLOATING MIC BAR ── */}
      <QuickMicBar isDark={isDark} />

      {/* ── EVENT MODAL ── */}
      {isModalOpen && selectedDay && (
        <EventModal
          day={selectedDay}
          language={language}
          onClose={() => setModalOpen(false)}
          onAddEvent={(date: string) => { setModalOpen(false); setAddEventDate(date) }}
          isDark={isDark}
        />
      )}

      {/* ── ADD EVENT MODAL ── */}
      {addEventDate && (
        <AddEventModal
          date={addEventDate}
          isDark={isDark}
          onClose={() => setAddEventDate(null)}
        />
      )}
    </>
  )
}