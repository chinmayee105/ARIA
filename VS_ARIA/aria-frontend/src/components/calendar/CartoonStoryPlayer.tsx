'use client'
import { useEffect, useRef, useState } from 'react'

interface Props {
  animationType: string
  festival: string
  story: string
  language: string
}

// Wikipedia se image fetch
async function fetchPersonImage(name: string): Promise<string | null> {
  try {
    const cleanName = name
      .replace(/birthday of/i, '')
      .replace(/death anniversary of/i, '')
      .replace(/jayanti/i, '')
      .replace(/punyatithi/i, '')
      .trim()

    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanName)}`
    )
    if (!res.ok) return null
    const data = await res.json()
    return data.thumbnail?.source || data.originalimage?.source || null
  } catch { return null }
}

// Is festival a person's day?
function isPersonDay(festival: string): boolean {
  const f = festival.toLowerCase()
  return f.includes('birthday') || f.includes('jayanti') ||
    f.includes('punyatithi') || f.includes('smruti') ||
    f.includes('death anniversary') || f.includes('janmdin') ||
    f.includes('rabindranath') || f.includes('gandhi') ||
    f.includes('ambedkar') || f.includes('nehru') ||
    f.includes('bhagat') || f.includes('subhas') ||
    f.includes('vivekananda') || f.includes('buddha')
}

// Festival colors
const FEST_COLORS: Record<string, string[]> = {
  diya:        ['#f97316', '#fbbf24', '#fb923c'],
  colors:      ['#ec4899', '#8b5cf6', '#06b6d4'],
  cake:        ['#f472b6', '#fbbf24', '#a78bfa'],
  snow:        ['#93c5fd', '#e0f2fe', '#dbeafe'],
  ganesh:      ['#f97316', '#fbbf24', '#fb923c'],
  dance:       ['#ec4899', '#f97316', '#a78bfa'],
  moon:        ['#fbbf24', '#f59e0b', '#fcd34d'],
  celebration: ['#f97316', '#a78bfa', '#06b6d4'],
}

const FEST_PARTICLES: Record<string, string[]> = {
  diya:        ['🪔', '✨', '💫', '🌟'],
  colors:      ['🎨', '🌈', '💦', '🎊'],
  cake:        ['🎂', '🎉', '🎈', '⭐'],
  snow:        ['❄️', '⛄', '🌟', '✨'],
  ganesh:      ['🐘', '🌺', '🙏', '✨'],
  dance:       ['💃', '🎵', '🌸', '✨'],
  moon:        ['🌙', '⭐', '✨', '🌟'],
  celebration: ['🎊', '🎉', '✨', '🌟'],
}

export default function CartoonStoryPlayer({ animationType, festival, story, language }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentWord, setCurrentWord] = useState(-1)
  const [personImage, setPersonImage] = useState<HTMLImageElement | null>(null)
  const [personImageUrl, setPersonImageUrl] = useState<string | null>(null)
  const [imageLoading, setImageLoading] = useState(false)
  const [currentScene, setCurrentScene] = useState(0)
  const animRef = useRef<number>()
  const tRef = useRef(0)
  const isTalkingRef = useRef(false)
  const isPerson = isPersonDay(festival)
  const colors = FEST_COLORS[animationType] || FEST_COLORS.celebration
  const particles = FEST_PARTICLES[animationType] || FEST_PARTICLES.celebration
  const words = story?.split(' ') || []
  const totalScenes = 4

  // Fetch person image
  useEffect(() => {
    if (isPerson && festival) {
      setImageLoading(true)
      fetchPersonImage(festival).then(url => {
        setPersonImageUrl(url)
        if (url) {
          const img = new Image()
          img.crossOrigin = 'anonymous'
          img.onload = () => { setPersonImage(img); setImageLoading(false) }
          img.onerror = () => setImageLoading(false)
          img.src = url
        } else {
          setImageLoading(false)
        }
      })
    }
  }, [festival, isPerson])

  // Canvas animation
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const W = canvas.width
    const H = canvas.height

    const draw = () => {
      tRef.current += 0.025
      const t = tRef.current
      ctx.clearRect(0, 0, W, H)

      if (isPerson) {
        drawPersonTribute(ctx, W, H, t, personImage, festival, colors, isTalkingRef.current, currentScene)
      } else {
        drawFestivalScene(ctx, W, H, t, animationType, colors, particles, isTalkingRef.current, currentScene)
      }

      animRef.current = requestAnimationFrame(draw)
    }
    draw()
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current) }
  }, [personImage, currentScene, animationType, isPerson])

  // Auto scene advance
  useEffect(() => {
    if (!isPlaying) return
    const interval = setInterval(() => {
      setCurrentScene(s => (s + 1) % totalScenes)
    }, (story.length * 45) / totalScenes)
    return () => clearInterval(interval)
  }, [isPlaying, story])

  // Auto play
  useEffect(() => {
    if (story) setTimeout(() => playStory(), 700)
  }, [story])

  const playStory = () => {
  window.speechSynthesis.cancel()
  window.speechSynthesis.cancel() // clear queue
  
  setTimeout(() => {
    setIsPlaying(true)
    setCurrentWord(0)
    isTalkingRef.current = true
    setCurrentScene(0)

    const u = new SpeechSynthesisUtterance(story)
    u.lang = 'en-IN'
    u.rate = 0.8
    u.pitch = 1.05
    u.volume = 1

    let wordIdx = 0
    u.onboundary = (e) => {
      if (e.name === 'word') {
        setCurrentWord(wordIdx++)
        isTalkingRef.current = true
      }
    }
    u.onend = () => {
      setIsPlaying(false)
      setCurrentWord(-1)
      isTalkingRef.current = false
    }
    u.onerror = () => {
      setIsPlaying(false)
      isTalkingRef.current = false
    }
    window.speechSynthesis.speak(u)
  }, 100) // small delay after cancel
}

  const stopStory = () => {
  window.speechSynthesis.cancel()
  window.speechSynthesis.cancel() // double call — browser bug fix
  setIsPlaying(false)
  setCurrentWord(-1)
  isTalkingRef.current = false
}

  return (
    <div>
      {/* Main Stage */}
      <div style={{
        borderRadius: 20, overflow: 'hidden',
        border: `1px solid ${colors[0]}44`,
        marginBottom: 14, position: 'relative',
        background: '#080818'
      }}>
        <canvas
          ref={canvasRef}
          width={520} height={300}
          style={{ width: '100%', height: 'auto', display: 'block' }}
        />

        {/* Loading overlay */}
        {imageLoading && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(8,8,24,0.8)'
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              border: `3px solid ${colors[0]}44`,
              borderTopColor: colors[0],
              animation: 'spin 1s linear infinite'
            }}/>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        )}

        {/* Scene dots */}
        <div style={{
          position: 'absolute', bottom: 10, left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex', gap: 6
        }}>
          {Array.from({ length: totalScenes }).map((_, i) => (
            <div key={i} onClick={() => setCurrentScene(i)} style={{
              width: i === currentScene ? 18 : 6, height: 6,
              borderRadius: 3, cursor: 'pointer',
              background: i === currentScene ? colors[0] : 'rgba(255,255,255,0.25)',
              transition: 'all 0.3s'
            }}/>
          ))}
        </div>

        {/* Playing bars */}
        {isPlaying && (
          <div style={{
            position: 'absolute', top: 10, right: 10,
            display: 'flex', gap: 2, alignItems: 'flex-end',
            background: 'rgba(0,0,0,0.5)', padding: '4px 8px', borderRadius: 8
          }}>
            {[12, 20, 16, 10].map((h, i) => (
              <div key={i} style={{
                width: 3, borderRadius: 2, background: colors[0],
                animation: `sb 0.6s ease-in-out infinite`,
                animationDelay: `${i * 0.12}s`,
                height: h
              }}/>
            ))}
            <style>{`@keyframes sb{0%,100%{transform:scaleY(0.3)}50%{transform:scaleY(1)}}`}</style>
          </div>
        )}
      </div>

      {/* Person image preview (if fetched) */}
      {isPerson && personImageUrl && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '10px 14px', borderRadius: 12, marginBottom: 12,
          background: `linear-gradient(135deg, ${colors[0]}11, rgba(255,255,255,0.03))`,
          border: `1px solid ${colors[0]}33`
        }}>
          <img
            src={personImageUrl}
            alt={festival}
            style={{
              width: 48, height: 48, borderRadius: '50%',
              objectFit: 'cover',
              border: `2px solid ${colors[0]}`,
              boxShadow: `0 0 12px ${colors[0]}66`
            }}
          />
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: colors[0] }}>
              {festival}
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>
              Wikipedia se fetched ✓
            </div>
          </div>
        </div>
      )}

      {/* Story text */}
      <div style={{
        padding: '14px 16px', borderRadius: 12,
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.07)',
        fontSize: 13, lineHeight: 1.9, marginBottom: 12
      }}>
        {words.map((word, i) => (
          <span key={i} style={{
            color: i === currentWord ? '#fff' : 'rgba(255,255,255,0.6)',
            fontWeight: i === currentWord ? 800 : 400,
            background: i === currentWord ? colors[0] + '44' : 'transparent',
            borderRadius: 4, padding: '1px 3px',
            fontSize: i === currentWord ? 14 : 13,
            transition: 'all 0.1s', display: 'inline-block'
          }}>
            {word}{' '}
          </span>
        ))}
      </div>

     
      {/* Controls */}
<div style={{ display: 'flex', gap: 8 }}>
  <button onClick={isPlaying ? stopStory : playStory} style={{
    flex: 1, padding: '12px', borderRadius: 12,
    border: 'none', cursor: 'pointer',
    fontSize: 14, fontWeight: 800, letterSpacing: 1,
    background: isPlaying
      ? 'linear-gradient(135deg,#ef4444,#dc2626)'
      : `linear-gradient(135deg,${colors[0]},${colors[1]})`,
    color: 'white',
    boxShadow: `0 0 20px ${isPlaying ? 'rgba(239,68,68,0.4)' : colors[0] + '44'}`
  }}>
    {isPlaying ? '⏹ STOP' : '▶ PHIR SUNAO'}
  </button>
  <button onClick={() => setCurrentScene(s => Math.max(0, s - 1))} style={{
    padding: '12px 16px', borderRadius: 12,
    border: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(255,255,255,0.05)',
    color: 'white', cursor: 'pointer', fontSize: 18
  }}>‹</button>
  <button onClick={() => setCurrentScene(s => (s + 1) % totalScenes)} style={{
    padding: '12px 16px', borderRadius: 12,
    border: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(255,255,255,0.05)',
    color: 'white', cursor: 'pointer', fontSize: 18
  }}>›</button>
</div>
    </div>
  )
}

// ── PERSON TRIBUTE ──────────────────────────────────────────
function drawPersonTribute(
  ctx: CanvasRenderingContext2D,
  W: number, H: number, t: number,
  img: HTMLImageElement | null,
  name: string, colors: string[],
  talking: boolean, scene: number
) {
  // Cinematic dark bg
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#050510')
  bg.addColorStop(1, '#0a0518')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Particle field
  for (let i = 0; i < 40; i++) {
    const px = (W / 40 * i * 3.7 + Math.sin(t * 0.3 + i) * 20) % W
    const py = (H / 40 * i * 2.3 + t * 15 * (i % 3 + 1) * 0.2) % H
    const pr = 0.8 + Math.sin(t + i) * 0.5
    ctx.beginPath()
    ctx.arc(px, py, pr, 0, Math.PI * 2)
    ctx.fillStyle = `hsla(${(t * 20 + i * 15) % 360},80%,70%,${0.2 + Math.sin(t + i) * 0.15})`
    ctx.fill()
  }

  if (img) {
    // Ken Burns effect — zoom + pan
    const zoom = 1 + Math.sin(t * 0.15) * 0.06
    const panX = Math.sin(t * 0.1) * 15
    const panY = Math.cos(t * 0.12) * 10

    // Circular frame
    const cx = W * 0.5, cy = H * 0.44
    const r = Math.min(W, H) * 0.28

    // Outer glow rings
    for (let ring = 3; ring >= 1; ring--) {
      ctx.beginPath()
      ctx.arc(cx, cy, r + ring * 12 + Math.sin(t * 2) * 3, 0, Math.PI * 2)
      ctx.strokeStyle = `${colors[0]}${Math.floor((0.15 / ring) * 255).toString(16).padStart(2, '0')}`
      ctx.lineWidth = 2
      ctx.stroke()
    }

    // Rotating decorative ring
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(t * 0.3)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      const dx = Math.cos(a) * (r + 8)
      const dy = Math.sin(a) * (r + 8)
      ctx.beginPath()
      ctx.arc(dx, dy, 3, 0, Math.PI * 2)
      ctx.fillStyle = i % 2 === 0 ? colors[0] : colors[1]
      ctx.fill()
    }
    ctx.restore()

    // Clip to circle and draw image
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.clip()

    const aspect = img.width / img.height
    let iw = r * 2 * zoom * Math.max(1, aspect)
    let ih = iw / aspect
    if (ih < r * 2 * zoom) { ih = r * 2 * zoom; iw = ih * aspect }

    ctx.drawImage(img,
      cx - iw / 2 + panX,
      cy - ih / 2 + panY,
      iw, ih
    )

    // Cinematic overlay
    const vignette = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r)
    vignette.addColorStop(0, 'transparent')
    vignette.addColorStop(1, 'rgba(0,0,0,0.4)')
    ctx.fillStyle = vignette
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
    ctx.restore()

    // Circle border
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.strokeStyle = colors[0]
    ctx.lineWidth = 3
    ctx.stroke()

    // Name plate
    const nameClean = name.replace(/birthday of/i, '').replace(/jayanti/i, '').trim()
    ctx.fillStyle = 'rgba(0,0,0,0.75)'
    ctx.beginPath()
    ctx.roundRect(cx - 130, cy + r + 10, 260, 36, 8)
    ctx.fill()

    ctx.fillStyle = colors[0]
    ctx.font = `bold 15px Cinzel,Georgia,serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(nameClean.toUpperCase(), cx, cy + r + 28)

    // Talking indicator
    if (talking) {
      ctx.fillStyle = colors[1]
      ctx.font = '12px sans-serif'
      ctx.fillText('● Speaking...', cx, cy + r + 54)
    }

  } else {
    // No image — show big emoji + name
    const emoji = name.toLowerCase().includes('gandhi') ? '🕊️' :
  name.toLowerCase().includes('ambedkar') ? '⚖️' :
  name.toLowerCase().includes('buddha') ? '☸️' :
  name.toLowerCase().includes('vivekananda') ? '🧘' : '🌟'

    const pulse = 1 + Math.sin(t * 2) * 0.05
    ctx.font = `${80 * pulse}px serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = colors[0]
    ctx.fillText(emoji, W / 2, H * 0.38)

    // Glow
    ctx.shadowColor = colors[0]
    ctx.shadowBlur = 30
    ctx.fillText(emoji, W / 2, H * 0.38)
    ctx.shadowBlur = 0

    ctx.fillStyle = colors[0]
    ctx.font = 'bold 18px Cinzel,Georgia,serif'
    ctx.fillText(name.toUpperCase(), W / 2, H * 0.7)
  }

  // Scene-based overlay effects
  if (scene === 1) {
    // Gold particles rain
    for (let i = 0; i < 15; i++) {
      const px = (W / 15 * i + t * 40 * (i % 3 + 1)) % W
      const py = (t * 60 * (i % 4 + 1) + i * 30) % H
      ctx.beginPath()
      ctx.arc(px, py, 2 + Math.sin(t + i), 0, Math.PI * 2)
      ctx.fillStyle = colors[Math.floor(i % colors.length)] + 'cc'
      ctx.fill()
    }
  }
  if (scene === 2) {
    // Light rays
    ctx.save()
    ctx.translate(W / 2, H * 0.44)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * 0.2
      ctx.beginPath()
      ctx.moveTo(0, 0)
      const rayLen = Math.min(W, H) * 0.5
      ctx.lineTo(Math.cos(a) * rayLen, Math.sin(a) * rayLen)
      const grad = ctx.createLinearGradient(0, 0, Math.cos(a) * rayLen, Math.sin(a) * rayLen)
      grad.addColorStop(0, colors[0] + '22')
      grad.addColorStop(1, 'transparent')
      ctx.strokeStyle = grad
      ctx.lineWidth = 20
      ctx.stroke()
    }
    ctx.restore()
  }
}

// ── FESTIVAL SCENE ───────────────────────────────────────────
function drawFestivalScene(
  ctx: CanvasRenderingContext2D,
  W: number, H: number, t: number,
  animationType: string,
  colors: string[],
  particles: string[],
  talking: boolean,
  scene: number
) {
  const fest = animationType

  // Gradient background
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  const bgColors: Record<string, [string, string]> = {
    diya:        ['#1a0500', '#0d0200'],
    colors:      ['#0a001a', '#001a0a'],
    cake:        ['#1a0010', '#0a000a'],
    snow:        ['#001020', '#000820'],
    ganesh:      ['#1a0800', '#0a0400'],
    dance:       ['#1a0010', '#10001a'],
    moon:        ['#000818', '#000010'],
    celebration: ['#0a0010', '#100008'],
  }
  const [c1, c2] = bgColors[fest] || bgColors.celebration
  bg.addColorStop(0, c1)
  bg.addColorStop(1, c2)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Scene-specific backgrounds
  if (fest === 'diya') {
    // Night sky with stars
    for (let i = 0; i < 50; i++) {
      const sx = (W / 50 * i * 3.7) % W
      const sy = (H / 50 * i * 1.3) % (H * 0.55)
      ctx.beginPath()
      ctx.arc(sx, sy, 0.8 + Math.sin(t * 0.5 + i) * 0.5, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255,220,100,${0.3 + Math.sin(t + i) * 0.3})`
      ctx.fill()
    }
    // Ground with rangoli
    ctx.fillStyle = '#1a0800'
    ctx.fillRect(0, H * 0.72, W, H * 0.28)
    // Rangoli circles
    for (let r = 60; r >= 10; r -= 15) {
      ctx.beginPath()
      ctx.arc(W / 2, H * 0.72, r, 0, Math.PI * 2)
      ctx.strokeStyle = colors[r % colors.length] + '88'
      ctx.lineWidth = 2
      ctx.stroke()
    }
    // Diyas row
    for (let i = 0; i < 7; i++) {
      const dx = W * 0.08 + (W * 0.84 / 6) * i
      const dy = H * 0.78
      // Diya base
      ctx.fillStyle = '#b45309'
      ctx.beginPath()
      ctx.ellipse(dx, dy, 14, 7, 0, 0, Math.PI * 2)
      ctx.fill()
      // Flame
      const fl = Math.sin(t * 4 + i) * 3
      ctx.beginPath()
      ctx.moveTo(dx, dy - 7)
      ctx.bezierCurveTo(dx - 5 + fl, dy - 16, dx + 5 - fl, dy - 16, dx, dy - 24 + fl)
      ctx.fillStyle = 'rgba(255,160,0,0.95)'
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(dx, dy - 9)
      ctx.bezierCurveTo(dx - 2, dy - 16, dx + 2, dy - 16, dx, dy - 20)
      ctx.fillStyle = 'rgba(255,255,180,0.9)'
      ctx.fill()
      // Glow
      const g = ctx.createRadialGradient(dx, dy - 12, 0, dx, dy - 12, 25)
      g.addColorStop(0, 'rgba(255,150,0,0.25)')
      g.addColorStop(1, 'transparent')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(dx, dy - 12, 25, 0, Math.PI * 2)
      ctx.fill()
    }
    // Fireworks
    if (scene >= 2) {
      for (let f = 0; f < 3; f++) {
        const fx = W * (0.2 + f * 0.3)
        const fy = H * (0.15 + Math.sin(t + f) * 0.1)
        for (let s = 0; s < 12; s++) {
          const a = (s / 12) * Math.PI * 2 + t
          const r2 = 30 + Math.sin(t * 3 + f) * 15
          ctx.beginPath()
          ctx.moveTo(fx, fy)
          ctx.lineTo(fx + Math.cos(a) * r2, fy + Math.sin(a) * r2)
          ctx.strokeStyle = `hsl(${(s * 30 + f * 60 + t * 50) % 360},90%,70%)`
          ctx.lineWidth = 1.5
          ctx.stroke()
          ctx.beginPath()
          ctx.arc(fx + Math.cos(a) * r2, fy + Math.sin(a) * r2, 2, 0, Math.PI * 2)
          ctx.fillStyle = `hsl(${(s * 30 + f * 60) % 360},90%,70%)`
          ctx.fill()
        }
      }
    }

  } else if (fest === 'colors') {
    // Holi — color clouds
    const holiCols = ['#ef4444','#f97316','#22c55e','#3b82f6','#a855f7','#ec4899','#eab308']
    for (let i = 0; i < 30; i++) {
      const cx2 = W * (0.05 + (i * 0.17) % 0.9)
      const cy2 = H * (0.05 + (i * 0.13) % 0.85)
      const r2 = 25 + i * 4 + Math.sin(t + i) * 8
      const g2 = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, r2)
      g2.addColorStop(0, holiCols[i % holiCols.length] + 'cc')
      g2.addColorStop(1, 'transparent')
      ctx.fillStyle = g2
      ctx.beginPath()
      ctx.arc(cx2, cy2, r2, 0, Math.PI * 2)
      ctx.fill()
    }
    // Color splash particles
    for (let i = 0; i < 20; i++) {
      const px = (W / 20 * i * 3.1 + t * 30 * (i % 3 + 1)) % W
      const py = (t * 50 * (i % 4 + 1) + i * 25) % H
      ctx.save()
      ctx.translate(px, py)
      ctx.rotate(t + i)
      ctx.fillStyle = holiCols[i % holiCols.length] + 'ee'
      ctx.beginPath()
      ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

  } else if (fest === 'cake') {
    // Birthday — colorful balloons and confetti
    const balloonCols = ['#ef4444','#f97316','#eab308','#22c55e','#3b82f6','#a855f7','#ec4899']
    for (let i = 0; i < 8; i++) {
      const bx = W * (0.08 + i * 0.12)
      const by = H * 0.15 + Math.sin(t * 0.8 + i) * 20
      // Balloon
      const bg2 = ctx.createRadialGradient(bx - 6, by - 8, 0, bx, by, 22)
      bg2.addColorStop(0, balloonCols[i % balloonCols.length] + 'ff')
      bg2.addColorStop(1, balloonCols[i % balloonCols.length] + 'aa')
      ctx.fillStyle = bg2
      ctx.beginPath()
      ctx.ellipse(bx, by, 18, 22, Math.sin(t + i) * 0.1, 0, Math.PI * 2)
      ctx.fill()
      // Shine
      ctx.fillStyle = 'rgba(255,255,255,0.25)'
      ctx.beginPath()
      ctx.ellipse(bx - 5, by - 7, 5, 7, -0.3, 0, Math.PI * 2)
      ctx.fill()
      // String
      ctx.beginPath()
      ctx.moveTo(bx, by + 22)
      for (let s = 0; s < 10; s++) {
        ctx.lineTo(bx + Math.sin(s * 0.8 + t + i) * 4, by + 22 + s * 8)
      }
      ctx.strokeStyle = balloonCols[i % balloonCols.length] + '88'
      ctx.lineWidth = 1
      ctx.stroke()
    }
    // Confetti
    for (let i = 0; i < 40; i++) {
      const cx2 = (W / 40 * i * 7 + t * 60 * (i % 3 + 1) * 0.3) % W
      const cy2 = (t * 50 * (i % 4 + 1) * 0.3 + i * 18) % H
      ctx.save()
      ctx.translate(cx2, cy2)
      ctx.rotate(t * 2 + i)
      ctx.fillStyle = balloonCols[i % balloonCols.length] + 'cc'
      ctx.fillRect(-5, -2, 10, 4)
      ctx.restore()
    }
    // Cake at bottom
    const ckx = W / 2, cky = H * 0.78
    ctx.fillStyle = '#fde68a'
    ctx.beginPath()
    ctx.roundRect(ckx - 55, cky - 20, 110, 40, 8)
    ctx.fill()
    ctx.fillStyle = '#fb923c'
    ctx.beginPath()
    ctx.roundRect(ckx - 45, cky - 38, 90, 22, 6)
    ctx.fill()
    // Candles
    for (let i = -2; i <= 2; i++) {
      const cx3 = ckx + i * 18
      ctx.fillStyle = balloonCols[Math.abs(i) % balloonCols.length]
      ctx.fillRect(cx3 - 3, cky - 54, 6, 18)
      const fl = Math.sin(t * 5 + i) * 2
      ctx.beginPath()
      ctx.ellipse(cx3 + fl, cky - 56, 4, 7, 0, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,200,0,0.95)'
      ctx.fill()
    }

  } else {
    // Generic celebration
    for (let i = 0; i < 30; i++) {
      const cx2 = W / 2 + Math.cos(t * 0.4 + (i / 30) * Math.PI * 2) * W * 0.35
      const cy2 = H / 2 + Math.sin(t * 0.5 + (i / 30) * Math.PI * 2) * H * 0.3
      ctx.beginPath()
      ctx.arc(cx2, cy2, 4 + Math.sin(t * 2 + i) * 2, 0, Math.PI * 2)
      ctx.fillStyle = `hsl(${(t * 30 + i * 20) % 360},85%,65%)`
      ctx.fill()
    }
  }

  // Floating emoji particles
  for (let i = 0; i < 8; i++) {
    const px = (W / 8 * i * 1.3 + Math.sin(t * 0.5 + i) * 30 + t * 15 * (i % 2 === 0 ? 1 : -1)) % W
    const py = H * 0.05 + (Math.sin(t * 0.8 + i * 0.7) * 0.15 + 0.15) * H
    ctx.font = `${20 + Math.sin(t + i) * 4}px serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.globalAlpha = 0.7 + Math.sin(t + i) * 0.3
    ctx.fillText(particles[i % particles.length], px, py)
    ctx.globalAlpha = 1
  }

  // Festival title
  ctx.fillStyle = 'rgba(0,0,0,0.5)'
  ctx.beginPath()
  ctx.roundRect(W / 2 - 140, H * 0.88, 280, 28, 6)
  ctx.fill()
  ctx.fillStyle = colors[0]
  ctx.font = 'bold 13px Rajdhani,sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.letterSpacing = '2px'
  ctx.fillText(animationType.toUpperCase() + ' CELEBRATION', W / 2, H * 0.88 + 14)
}