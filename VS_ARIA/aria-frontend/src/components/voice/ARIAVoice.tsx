'use client'
import { useState } from 'react'
import { n8nAPI } from '@/services/n8n'
import { useARIAStore } from '@/store/ariaStore'

export default function ARIAVoice() {
  const [listening, setListening] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [response, setResponse] = useState('')
  const [transcript, setTranscript] = useState('')
  const [showPanel, setShowPanel] = useState(false)
  const { language } = useARIAStore()

  const speak = (text: string) => {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = language === 'hindi' ? 'hi-IN' : 'en-IN'
    u.rate = 0.9
    window.speechSynthesis.speak(u)
  }

  const startListening = () => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
    if (!SpeechRecognition) {
      setResponse('Browser voice support nahi hai — Chrome use karo!')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = language === 'hindi' ? 'hi-IN' : 'en-IN'
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onstart = () => setListening(true)

    recognition.onresult = async (e: any) => {
      const spoken = e.results[0][0].transcript
      setTranscript(spoken)
      setListening(false)
      setProcessing(true)

      try {
        // Event add karna hai?
        const isAddEvent = spoken.toLowerCase().includes('add') ||
          spoken.toLowerCase().includes('baje') ||
          spoken.toLowerCase().includes('meeting') ||
          spoken.toLowerCase().includes('reminder') ||
          spoken.toLowerCase().includes('event')

        if (isAddEvent) {
          await n8nAPI.addEvent(spoken)
          const msg = `"${spoken}" — calendar mein add kar diya! ✅`
          setResponse(msg)
          speak('Event calendar mein add ho gaya!')
        } else {
          // ARIA se pucho
          const res = await n8nAPI.voiceCommand(spoken, language)
          setResponse(res.response || res)
          speak(res.response || '')
        }
      } catch {
        setResponse('n8n se connect nahi ho paya — server running hai?')
      } finally {
        setProcessing(false)
      }
    }

    recognition.onerror = () => {
      setListening(false)
      setResponse('Voice capture failed — dobara try karo!')
    }

    recognition.onend = () => setListening(false)
    recognition.start()
  }

  return (
    <>
      {/* Floating Mic Button */}
      <button
        onClick={() => { setShowPanel(!showPanel); if (!showPanel) setResponse('') }}
        style={{
          position: 'fixed', bottom: 32, right: 32, zIndex: 90,
          width: 64, height: 64, borderRadius: '50%', border: 'none',
          cursor: 'pointer', fontSize: 28,
          background: listening
            ? 'linear-gradient(135deg,#ef4444,#dc2626)'
            : 'linear-gradient(135deg,#f97316,#7c3aed)',
          boxShadow: listening
            ? '0 0 0 8px rgba(239,68,68,0.2), 0 0 30px rgba(239,68,68,0.5)'
            : '0 0 0 4px rgba(249,115,22,0.2), 0 0 20px rgba(249,115,22,0.4)',
          transform: listening ? 'scale(1.15)' : 'scale(1)',
          transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)',
          animation: listening ? 'voicePulse 1s infinite' : 'none'
        }}
      >
        {listening ? '⏹' : processing ? '⏳' : '🎙️'}
      </button>

      {/* Voice Panel */}
      {showPanel && (
        <div style={{
          position: 'fixed', bottom: 110, right: 32, zIndex: 90,
          width: 320, borderRadius: 20, padding: 20,
          background: 'rgba(10,10,30,0.97)',
          border: '1px solid rgba(249,115,22,0.3)',
          boxShadow: '0 0 40px rgba(249,115,22,0.2)',
          backdropFilter: 'blur(20px)'
        }}>
          {/* Header */}
          <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', marginBottom: 16
          }}>
            <div>
              <div style={{
                fontSize: 14, fontWeight: 800, color: '#f97316', letterSpacing: 2
              }}>🎙️ ARIA VOICE</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>
                Bolo — ARIA sunega!
              </div>
            </div>
            <button onClick={() => setShowPanel(false)} style={{
              background: 'rgba(255,255,255,0.08)', border: 'none',
              color: 'white', width: 28, height: 28, borderRadius: '50%',
              cursor: 'pointer', fontSize: 14
            }}>✕</button>
          </div>

          {/* Examples */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: 1, marginBottom: 8 }}>
              EXAMPLES:
            </div>
            {[
              'Kal 3 baje meeting add karo',
              'Aaj kaisa din hai?',
              'Koi festival aane wala hai?',
            ].map((ex, i) => (
              <div key={i} style={{
                fontSize: 11, color: 'rgba(255,255,255,0.5)',
                padding: '4px 8px', borderRadius: 6, marginBottom: 4,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.06)'
              }}>"{ex}"</div>
            ))}
          </div>

          {/* Transcript */}
          {transcript && (
            <div style={{
              padding: 10, borderRadius: 10, marginBottom: 12,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              fontSize: 12, color: 'rgba(255,255,255,0.7)'
            }}>
              🗣 "{transcript}"
            </div>
          )}

          {/* Response */}
          {response && (
            <div style={{
              padding: 12, borderRadius: 10, marginBottom: 12,
              background: 'rgba(249,115,22,0.08)',
              border: '1px solid rgba(249,115,22,0.2)',
              fontSize: 12, color: 'rgba(255,255,255,0.8)', lineHeight: 1.6
            }}>
              🤖 {response}
              <button onClick={() => speak(response)} style={{
                marginLeft: 8, fontSize: 14, background: 'none',
                border: 'none', cursor: 'pointer'
              }}>🔊</button>
            </div>
          )}

          {/* Big Mic Button */}
          <button
            onClick={startListening}
            disabled={listening || processing}
            style={{
              width: '100%', padding: '14px', borderRadius: 14,
              border: 'none', cursor: listening ? 'not-allowed' : 'pointer',
              fontSize: 14, fontWeight: 800, letterSpacing: 2,
              background: listening
                ? 'linear-gradient(135deg,#ef4444,#dc2626)'
                : 'linear-gradient(135deg,#f97316,#7c3aed)',
              color: 'white',
              boxShadow: listening ? '0 0 20px rgba(239,68,68,0.4)' : '0 0 20px rgba(249,115,22,0.3)',
              transition: 'all 0.3s'
            }}
          >
            {listening ? '🔴 SUN RAHA HUN...' : processing ? '⏳ SOCH RAHA HUN...' : '🎙️ BOLO'}
          </button>
        </div>
      )}

      <style>{`
        @keyframes voicePulse {
          0%,100% { box-shadow: 0 0 0 4px rgba(239,68,68,0.2), 0 0 20px rgba(239,68,68,0.4); }
          50% { box-shadow: 0 0 0 12px rgba(239,68,68,0.1), 0 0 40px rgba(239,68,68,0.6); }
        }
      `}</style>
    </>
  )
}