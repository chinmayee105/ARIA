'use client'
import { useState } from 'react'
import { n8nAPI } from '@/services/n8n'
import FestivalAnimation from './FestivalAnimation'
import StoryPlayer from './StoryPlayer'
import CartoonStoryPlayer from './CartoonStoryPlayer'

const META: Record<string, any> = {
  festival: { icon: '🎊', color: '#f97316', glow: 'rgba(249,115,22,0.4)' },
  vrat:     { icon: '🙏', color: '#fbbf24', glow: 'rgba(251,191,36,0.4)' },
  exam:     { icon: '📚', color: '#a78bfa', glow: 'rgba(167,139,250,0.4)' },
  birthday: { icon: '🎂', color: '#f472b6', glow: 'rgba(244,114,182,0.4)' },
  muhurt:   { icon: '⭐', color: '#34d399', glow: 'rgba(52,211,153,0.4)' },
  normal:   { icon: '📅', color: '#94a3b8', glow: 'rgba(148,163,184,0.4)' },
}

export default function EventModal({ day, onClose, language, onAddEvent, isDark }: any)  {
  const [tab, setTab] = useState<'panchang'|'story'|'recipe'|'mood'>('panchang')
  const [loading, setLoading] = useState(false)
  const [story, setStory] = useState<any>(null)
  const [recipes, setRecipes] = useState<any[]>([])
  const [moodData, setMoodData] = useState<any>(null)
  const [mood, setMood] = useState('happy')
  const [energy, setEnergy] = useState('high')
  const [ariaVoice, setAriaVoice] = useState('')
  const [error, setError] = useState('')

  if (!day) return null
  const primary = day.eventTypes?.[0] || 'normal'
  const meta = META[primary] || META.normal
  const festival = day.festival && day.festival !== 'N/A' ? day.festival : ''
  const dateStr = new Date(day.date + 'T12:00:00').toLocaleDateString('hi-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })

  // Speak via Web Speech API
  const speak = (text: string) => {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = language === 'hindi' ? 'hi-IN' : 'en-IN'
    u.rate = 0.9
    window.speechSynthesis.speak(u)
  }

  // Fetch story + recipe
  const fetchStoryRecipe = async () => {
    if (!festival) { setError('Is din koi festival nahi hai!'); return }
    setLoading(true); setError('')
    try {
      const res = await n8nAPI.recipeStory(festival, 'both', 'all', language)
      setStory(res.story || '')
      setRecipes(res.recipes || [])
      if (res.story) speak(res.story)
    } catch {
      setError('Story load nahi hui — n8n running hai?')
    } finally { setLoading(false) }
  }

  // Fetch mood
  const fetchMood = async () => {
    setLoading(true); setError('')
    try {
      const events = day.events?.map((e:any) => e.title).join(', ') || 'No events'
      const res = await n8nAPI.moodCheck('User', mood, energy, events)
      setMoodData(res)
      if (res.response) speak(res.response)
    } catch {
      setError('Mood check failed — n8n running hai?')
    } finally { setLoading(false) }
  }

  // ARIA voice command
  const askARIA = async () => {
    const cmd = `${day.date} ka din kaisa hai? Festival: ${festival || 'none'}, Tithi: ${day.tithi || 'unknown'}`
    setLoading(true)
    try {
      const res = await n8nAPI.voiceCommand(cmd, language)
      setAriaVoice(res.response || '')
      if (res.response) speak(res.response)
    } catch {
      setError('ARIA respond nahi kar raha!')
    } finally { setLoading(false) }
  }

  const TAB_STYLE = (active: boolean, color = '#f97316') => ({
    padding: '8px 16px', borderRadius: 8, fontSize: 12,
    fontWeight: 700, cursor: 'pointer', letterSpacing: 1,
    border: `1px solid ${active ? color : 'rgba(255,255,255,0.1)'}`,
    background: active ? `${color}22` : 'transparent',
    color: active ? color : 'rgba(255,255,255,0.5)',
    transition: 'all 0.2s'
  })

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(4,4,26,0.9)', backdropFilter: 'blur(20px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        width: '100%', maxWidth: 560, maxHeight: '90vh',
        overflowY: 'auto', borderRadius: 24, padding: 28,
        background: 'linear-gradient(135deg,rgba(10,10,30,0.99),rgba(20,20,50,0.99))',
        border: `1px solid ${meta.color}44`,
        boxShadow: `0 0 60px ${meta.glow}`,
        position: 'relative'
      }}>

        {/* Close */}
        <button onClick={onClose} style={{
          position: 'absolute', top: 16, right: 16,
          background: 'rgba(255,255,255,0.08)', border: 'none',
          color: 'white', width: 32, height: 32,
          borderRadius: '50%', cursor: 'pointer', fontSize: 16
        }}>✕</button>

        {/* Header */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>{meta.icon}</div>
          <div style={{
            fontSize: 24, fontWeight: 900,
            fontFamily: 'Cinzel,Georgia,serif',
            color: meta.color, textShadow: `0 0 20px ${meta.glow}`
          }}>
            {new Date(day.date + 'T12:00:00').getDate()} — {festival || 'Aaj Ka Din'}
          </div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>
            {dateStr}
          </div>
        </div>

        {/* ARIA Ask Button */}
        <button onClick={askARIA} style={{
          width: '100%', padding: '10px 16px', marginBottom: 16,
          borderRadius: 12, cursor: 'pointer', fontSize: 13, fontWeight: 700,
          background: 'linear-gradient(135deg,rgba(249,115,22,0.2),rgba(124,58,237,0.2))',
          border: '1px solid rgba(249,115,22,0.4)', color: '#fbbf24',
          letterSpacing: 1, transition: 'all 0.2s'
        }}>
          🎙️ ARIA SE PUCHO — Is Din Ke Baare Mein
        </button>

        {/* ARIA Response */}
        {ariaVoice && (
          <div style={{
            padding: 14, borderRadius: 12, marginBottom: 16,
            background: 'rgba(251,191,36,0.08)',
            border: '1px solid rgba(251,191,36,0.2)',
            fontSize: 13, color: 'rgba(255,255,255,0.8)', lineHeight: 1.6
          }}>
            🤖 {ariaVoice}
            <button onClick={() => speak(ariaVoice)} style={{
              marginLeft: 8, fontSize: 16, background: 'none',
              border: 'none', cursor: 'pointer'
            }}>🔊</button>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          <button style={TAB_STYLE(tab==='panchang','#fbbf24')} onClick={()=>setTab('panchang')}>🌅 PANCHANG</button>
          <button style={TAB_STYLE(tab==='story','#f97316')} onClick={()=>{setTab('story');if(!story)fetchStoryRecipe()}}>📖 STORY</button>
          <button style={TAB_STYLE(tab==='recipe','#34d399')} onClick={()=>{setTab('recipe');if(!recipes.length)fetchStoryRecipe()}}>🍽️ RECIPE</button>
          <button style={TAB_STYLE(tab==='mood','#a78bfa')} onClick={()=>setTab('mood')}>💙 MOOD</button>
        </div>

        {/* Add Event Button */}
<button
  onClick={() => onAddEvent?.(day.date)}
  style={{
    width: '100%', padding: '10px', marginBottom: 16,
    borderRadius: 12, cursor: 'pointer', fontSize: 13, fontWeight: 700,
    background: 'linear-gradient(135deg,rgba(52,211,153,0.2),rgba(124,111,255,0.2))',
    border: '1px solid rgba(52,211,153,0.4)', color: '#34d399',
    letterSpacing: 1
  }}
>
  ➕ IS DIN EVENT ADD KARO
</button>

        {/* Error */}
        {error && (
          <div style={{
            padding: 12, borderRadius: 10, marginBottom: 16,
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            fontSize: 12, color: '#fca5a5'
          }}>⚠️ {error}</div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 32, gap: 12
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              border: '3px solid rgba(249,115,22,0.3)',
              borderTopColor: '#f97316',
              animation: 'spin 1s linear infinite'
            }}/>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>
              ARIA soch raha hai...
            </span>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        )}

        {/* PANCHANG TAB */}
        {!loading && tab === 'panchang' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              ['🌙', 'Tithi', day.tithi],
              ['⭐', 'Nakshatra', day.nakshatra],
              ['🕐', 'Rahukaal', day.rahukaal],
              ['✨', 'Shubh Muhurt', day.shubh_muhurt],
              ['🙏', 'Vrat', day.vrat],
              ['🔮', 'Yoga', day.yoga],
              ['🎊', 'Festival', day.festival],
              ['📿', 'Mantra', day.aaj_ka_mantra],
            ].map(([icon, label, value]) => value && value !== 'N/A' && (
              <div key={label as string} style={{
                padding: 14, borderRadius: 12,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)'
              }}>
                <div style={{ fontSize: 18 }}>{icon}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 4, letterSpacing: 1 }}>
                  {label as string}
                </div>
                <div style={{ fontSize: 13, color: 'white', fontWeight: 600, marginTop: 4 }}>
                  {value as string}
                </div>
              </div>
            ))}
            {/* Events */}
            {day.events?.length > 0 && (
              <div style={{
                gridColumn: '1/-1', padding: 14, borderRadius: 12,
                background: 'rgba(167,139,250,0.08)',
                border: '1px solid rgba(167,139,250,0.2)'
              }}>
                <div style={{ fontSize: 11, color: '#a78bfa', letterSpacing: 2, marginBottom: 10 }}>
                  📋 AAPKE EVENTS
                </div>
                {day.events.map((e: any, i: number) => (
                  <div key={i} style={{
                    padding: '6px 10px', borderRadius: 8, marginBottom: 6,
                    background: 'rgba(167,139,250,0.1)',
                    fontSize: 13, color: 'rgba(255,255,255,0.8)'
                  }}>• {e.title}</div>
                ))}
              </div>
            )}
          </div>
        )}

        

{/* STORY TAB */}
{!loading && tab === 'story' && (
  <CartoonStoryPlayer
    animationType={day.animationType || 'celebration'}
    festival={festival || 'Festival'}
    story={typeof story === 'string' ? story : story?.story || ''}
    language={language}
  />
)}

        {/* RECIPE TAB */}
        {!loading && tab === 'recipe' && (
          <div>
            {recipes.length > 0 ? recipes.map((r: any, i: number) => (
              <div key={i} style={{
                padding: 16, borderRadius: 16, marginBottom: 12,
                background: 'rgba(52,211,153,0.06)',
                border: '1px solid rgba(52,211,153,0.2)'
              }}>
                <div style={{
                  fontSize: 16, fontWeight: 800, color: '#34d399', marginBottom: 8
                }}>🍽️ {r.recipe_name}</div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <span style={{
                    fontSize: 11, padding: '2px 8px', borderRadius: 20,
                    background: 'rgba(52,211,153,0.15)', color: '#34d399'
                  }}>⏱ {r.cooking_time}</span>
                  <span style={{
                    fontSize: 11, padding: '2px 8px', borderRadius: 20,
                    background: 'rgba(251,191,36,0.15)', color: '#fbbf24'
                  }}>📊 {r.difficulty}</span>
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 8 }}>
                  <strong style={{ color: 'rgba(255,255,255,0.8)' }}>Ingredients:</strong> {r.ingredients}
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 12 }}>
                  <strong style={{ color: 'rgba(255,255,255,0.8)' }}>Steps:</strong> {r.steps}
                </div>
                <a href={r.youtube_url} target="_blank" rel="noopener noreferrer" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '8px 16px', borderRadius: 10,
                  background: 'rgba(239,68,68,0.2)',
                  border: '1px solid rgba(239,68,68,0.4)',
                  color: '#fca5a5', fontSize: 13, fontWeight: 700,
                  textDecoration: 'none'
                }}>
                  ▶ YouTube Pe Dekho
                </a>
              </div>
            )) : (
              <div style={{ textAlign: 'center', padding: 32, color: 'rgba(255,255,255,0.4)' }}>
                {festival ? 'Recipes load ho rahi hain...' : '⚠️ Festival nahi — recipes available nahi'}
              </div>
            )}
          </div>
        )}

        {/* MOOD TAB */}
        {!loading && tab === 'mood' && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 8, letterSpacing: 1 }}>
                ABHI KAISA FEEL HO RAHA HAI?
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['happy','stressed','tired','excited','anxious','focused'].map(m => (
                  <button key={m} onClick={() => setMood(m)} style={{
                    padding: '6px 14px', borderRadius: 20, cursor: 'pointer',
                    fontSize: 12, fontWeight: 700, letterSpacing: 1,
                    border: `1px solid ${mood===m ? '#a78bfa' : 'rgba(255,255,255,0.1)'}`,
                    background: mood===m ? 'rgba(167,139,250,0.2)' : 'transparent',
                    color: mood===m ? '#a78bfa' : 'rgba(255,255,255,0.5)',
                    textTransform: 'capitalize'
                  }}>{m}</button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 8, letterSpacing: 1 }}>
                ENERGY LEVEL?
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {['low','medium','high'].map(e => (
                  <button key={e} onClick={() => setEnergy(e)} style={{
                    padding: '6px 20px', borderRadius: 20, cursor: 'pointer',
                    fontSize: 12, fontWeight: 700, letterSpacing: 1,
                    border: `1px solid ${energy===e ? '#34d399' : 'rgba(255,255,255,0.1)'}`,
                    background: energy===e ? 'rgba(52,211,153,0.2)' : 'transparent',
                    color: energy===e ? '#34d399' : 'rgba(255,255,255,0.5)',
                    textTransform: 'capitalize'
                  }}>{e}</button>
                ))}
              </div>
            </div>

            <button onClick={fetchMood} style={{
              width: '100%', padding: '12px 20px', borderRadius: 12,
              background: 'linear-gradient(135deg,rgba(167,139,250,0.3),rgba(249,115,22,0.2))',
              border: '1px solid rgba(167,139,250,0.4)',
              color: '#a78bfa', cursor: 'pointer', fontSize: 14,
              fontWeight: 700, letterSpacing: 1, marginBottom: 16
            }}>
              💙 ARIA SE SCHEDULE SUGGESTION LO
            </button>

            {moodData && (
              <div style={{
                padding: 16, borderRadius: 12,
                background: 'rgba(167,139,250,0.08)',
                border: '1px solid rgba(167,139,250,0.2)',
                fontSize: 13, color: 'rgba(255,255,255,0.8)', lineHeight: 1.7
              }}>
                {moodData.response || moodData}
                <button onClick={() => speak(moodData.response || '')} style={{
                  display: 'block', marginTop: 10, padding: '6px 14px',
                  borderRadius: 8, background: 'rgba(167,139,250,0.2)',
                  border: '1px solid rgba(167,139,250,0.3)',
                  color: '#a78bfa', cursor: 'pointer', fontSize: 12
                }}>🔊 Sunao</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}