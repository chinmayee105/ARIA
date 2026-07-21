'use client'
import { useState, useEffect, useRef } from 'react'
import Lottie from 'lottie-react'

const LOTTIE_URLS: Record<string, string> = {
  diya: 'https://assets2.lottiefiles.com/packages/lf20_qnda8fid.json',
  colors: 'https://assets9.lottiefiles.com/packages/lf20_zyquagfl.json',
  cake: 'https://assets2.lottiefiles.com/packages/lf20_touohxv0.json',
  snow: 'https://assets9.lottiefiles.com/packages/lf20_yrqf0mxb.json',
  ganesh: 'https://assets3.lottiefiles.com/packages/lf20_t9gkkhz4.json',
  celebration: 'https://assets2.lottiefiles.com/packages/lf20_obhph8mn.json',
  dance: 'https://assets4.lottiefiles.com/packages/lf20_uu0x8lqv.json',
  moon: 'https://assets9.lottiefiles.com/packages/lf20_ydo1amjm.json',
}

const CARTOON_CHARS: Record<string, { emojis: string[], colors: string[] }> = {
  diya:        { emojis: ['🪔','✨','🎆','🌟','🪔','💫'], colors: ['#f97316','#fbbf24','#f59e0b'] },
  colors:      { emojis: ['🎨','🌈','💦','🎭','🎊','🖌️'], colors: ['#ec4899','#8b5cf6','#06b6d4'] },
  cake:        { emojis: ['🎂','🎉','🎈','🎁','⭐','🥳'], colors: ['#f472b6','#fbbf24','#a78bfa'] },
  snow:        { emojis: ['❄️','⛄','🎄','🌟','🎅','🦌'], colors: ['#93c5fd','#e0f2fe','#dbeafe'] },
  ganesh:      { emojis: ['🐘','🌺','🎊','✨','🙏','🌸'], colors: ['#f97316','#fbbf24','#fb923c'] },
  dance:       { emojis: ['💃','🎵','🌸','✨','🎶','🕺'], colors: ['#ec4899','#f97316','#a78bfa'] },
  moon:        { emojis: ['🌙','⭐','🕌','✨','🌟','🤲'], colors: ['#fbbf24','#f59e0b','#fcd34d'] },
  celebration: { emojis: ['🎊','🎉','✨','🌟','🎆','🎇'], colors: ['#f97316','#a78bfa','#06b6d4'] },
}

interface Props {
  animationType: string
  festival: string
  story: string
  language: string
}

export default function StoryPlayer({ animationType, festival, story, language }: Props) {
  const [lottieData, setLottieData] = useState<any>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentWord, setCurrentWord] = useState(-1)
  const [autoStarted, setAutoStarted] = useState(false)
  const words = story?.split(' ') || []
  const chars = CARTOON_CHARS[animationType] || CARTOON_CHARS.celebration

  // Auto-fetch lottie
  useEffect(() => {
    const url = LOTTIE_URLS[animationType] || LOTTIE_URLS.celebration
    fetch(url)
      .then(r => r.json())
      .then(setLottieData)
      .catch(() => {})
  }, [animationType])

  // Auto-play story when component mounts
  useEffect(() => {
    if (story && !autoStarted) {
      setAutoStarted(true)
      setTimeout(() => speakStory(), 800)
    }
  }, [story])

  const speakStory = () => {
    window.speechSynthesis.cancel()
    setIsPlaying(true)
    setCurrentWord(0)

    const u = new SpeechSynthesisUtterance(story)
    u.lang = 'en-IN'
    u.rate = 0.82
    u.pitch = 1.1
    u.volume = 1

    let wordIdx = 0
    u.onboundary = (e) => {
      if (e.name === 'word') setCurrentWord(wordIdx++)
    }
    u.onend = () => {
      setIsPlaying(false)
      setCurrentWord(-1)
    }
    u.onerror = () => setIsPlaying(false)
    window.speechSynthesis.speak(u)
  }

  const stopSpeaking = () => {
    window.speechSynthesis.cancel()
    setIsPlaying(false)
    setCurrentWord(-1)
  }

  return (
    <div>
      {/* Main Animation Stage */}
      <div style={{
        borderRadius: 20, overflow: 'hidden',
        border: `1px solid ${chars.colors[0]}44`,
        background: `linear-gradient(135deg, rgba(0,0,0,0.5), rgba(20,20,50,0.8))`,
        marginBottom: 16, position: 'relative',
        minHeight: 240
      }}>

        {/* Lottie OR CSS Cartoon */}
        {lottieData ? (
          <Lottie
            animationData={lottieData}
            loop={true}
            style={{ height: 220, width: '100%' }}
          />
        ) : (
          <CartoonStage
            chars={chars}
            isPlaying={isPlaying}
            animationType={animationType}
          />
        )}

        {/* Festival badge */}
        <div style={{
          position: 'absolute', bottom: 12, left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.8)',
          padding: '5px 18px', borderRadius: 20,
          fontSize: 11, fontWeight: 800,
          color: chars.colors[0], letterSpacing: 2,
          whiteSpace: 'nowrap',
          border: `1px solid ${chars.colors[0]}44`
        }}>
          {festival?.toUpperCase()}
        </div>

        {/* Playing indicator */}
        {isPlaying && (
          <div style={{
            position: 'absolute', top: 12, right: 12,
            display: 'flex', gap: 3, alignItems: 'flex-end'
          }}>
            {[1,2,3,4].map(i => (
              <div key={i} style={{
                width: 3, borderRadius: 2,
                background: chars.colors[0],
                animation: `soundbar${i} 0.8s ease-in-out infinite`,
                animationDelay: `${i * 0.1}s`
              }}/>
            ))}
            <style>{`
              @keyframes soundbar1{0%,100%{height:6px}50%{height:20px}}
              @keyframes soundbar2{0%,100%{height:10px}50%{height:28px}}
              @keyframes soundbar3{0%,100%{height:8px}50%{height:22px}}
              @keyframes soundbar4{0%,100%{height:4px}50%{height:16px}}
            `}</style>
          </div>
        )}
      </div>

      {/* Story text — word by word highlight */}
      <div style={{
        padding: '16px 20px', borderRadius: 14,
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        fontSize: 13, lineHeight: 2,
        marginBottom: 14, minHeight: 80
      }}>
        {words.map((word, i) => (
          <span key={i} style={{
            color: i === currentWord ? '#fff' : 'rgba(255,255,255,0.65)',
            fontWeight: i === currentWord ? 800 : 400,
            background: i === currentWord ? chars.colors[0] + '44' : 'transparent',
            borderRadius: 4, padding: '1px 3px',
            fontSize: i === currentWord ? 15 : 13,
            transition: 'all 0.1s',
            display: 'inline-block'
          }}>
            {word}{' '}
          </span>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={isPlaying ? stopSpeaking : speakStory}
          style={{
            flex: 1, padding: '12px', borderRadius: 12,
            border: 'none', cursor: 'pointer',
            fontSize: 14, fontWeight: 800, letterSpacing: 1,
            background: isPlaying
              ? 'linear-gradient(135deg,#ef4444,#dc2626)'
              : `linear-gradient(135deg,${chars.colors[0]},${chars.colors[1]})`,
            color: 'white',
            boxShadow: isPlaying
              ? '0 0 20px rgba(239,68,68,0.4)'
              : `0 0 20px ${chars.colors[0]}66`,
            transition: 'all 0.3s'
          }}
        >
          {isPlaying ? '⏹ ROKO' : '▶ PHIR SUNAO'}
        </button>
      </div>
    </div>
  )
}

// CSS Cartoon Stage
function CartoonStage({ chars, isPlaying, animationType }: any) {
  return (
    <div style={{
      height: 220, display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      position: 'relative', overflow: 'hidden'
    }}>
      <style>{`
        @keyframes charBounce {
          0%,100%{transform:translateY(0) scale(1) rotate(0deg)}
          25%{transform:translateY(-25px) scale(1.15) rotate(-5deg)}
          75%{transform:translateY(-15px) scale(1.1) rotate(5deg)}
        }
        @keyframes charFloat {
          0%,100%{transform:translateY(0) rotate(0deg)}
          50%{transform:translateY(-18px) rotate(10deg)}
        }
        @keyframes charSpin {
          from{transform:rotate(0deg) scale(1)}
          50%{transform:rotate(180deg) scale(1.2)}
          to{transform:rotate(360deg) scale(1)}
        }
        @keyframes starPop {
          0%,100%{transform:scale(1) rotate(0deg);opacity:0.7}
          50%{transform:scale(1.4) rotate(180deg);opacity:1}
        }
        @keyframes bgPulse {
          0%,100%{opacity:0.3}
          50%{opacity:0.6}
        }
      `}</style>

      {/* Background glow */}
      <div style={{
        position: 'absolute', inset: 0,
        background: `radial-gradient(circle at center, ${chars.colors[0]}22, transparent 70%)`,
        animation: 'bgPulse 2s ease-in-out infinite'
      }}/>

      {/* Main characters */}
      <div style={{
        display: 'flex', gap: 12, alignItems: 'center',
        zIndex: 2, flexWrap: 'wrap', justifyContent: 'center',
        padding: '0 20px'
      }}>
        {chars.emojis.map((emoji: string, i: number) => (
          <div key={i} style={{
            fontSize: i === 0 ? 64 : i < 3 ? 44 : 32,
            filter: `drop-shadow(0 0 ${i === 0 ? 16 : 8}px ${chars.colors[i % chars.colors.length]})`,
            animation: isPlaying
              ? i % 3 === 0
                ? `charBounce ${0.8 + i * 0.15}s ease-in-out infinite`
                : i % 3 === 1
                  ? `charFloat ${1 + i * 0.2}s ease-in-out infinite`
                  : `charSpin ${2 + i * 0.3}s linear infinite`
              : `charFloat ${2 + i * 0.5}s ease-in-out infinite`,
            animationDelay: `${i * 0.15}s`,
            cursor: 'default',
            userSelect: 'none'
          }}>
            {emoji}
          </div>
        ))}
      </div>

      {/* Floating particles when playing */}
      {isPlaying && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} style={{
              position: 'absolute',
              left: `${10 + (i * 7) % 80}%`,
              top: `${15 + (i * 11) % 70}%`,
              fontSize: 16,
              animation: `starPop ${1 + (i % 3) * 0.4}s ease-in-out infinite`,
              animationDelay: `${i * 0.18}s`,
              filter: `drop-shadow(0 0 4px ${chars.colors[i % chars.colors.length]})`
            }}>
              {['✨','⭐','💫','🌟'][i % 4]}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}