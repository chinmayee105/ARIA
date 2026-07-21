'use client'
import { motion } from 'framer-motion'
import { useARIAStore } from '@/store/ariaStore'

const EVENT_ICONS: Record<string, string> = {
  festival: '🎊',
  vrat: '🙏',
  exam: '📚',
  birthday: '🎂',
  muhurt: '⭐',
  normal: ''
}

interface DayCellProps {
  day: any
  isToday: boolean
}

export default function DayCell({ day, isToday }: DayCellProps) {
  const { setSelectedDate } = useARIAStore()
  const primaryType = day.eventTypes?.[0] || 'normal'
  const dayNum = new Date(day.date + 'T00:00:00').getDate()

  const borderColor =
    primaryType === 'festival' ? '#fb923c' :
    primaryType === 'vrat' ? '#facc15' :
    primaryType === 'exam' ? '#a78bfa' :
    primaryType === 'birthday' ? '#f472b6' :
    primaryType === 'muhurt' ? '#fbbf24' :
    'rgba(255,255,255,0.1)'

  const bgColor =
    primaryType === 'festival' ? 'rgba(251,146,60,0.15)' :
    primaryType === 'vrat' ? 'rgba(250,204,21,0.1)' :
    primaryType === 'exam' ? 'rgba(167,139,250,0.15)' :
    primaryType === 'birthday' ? 'rgba(244,114,182,0.15)' :
    primaryType === 'muhurt' ? 'rgba(251,191,36,0.1)' :
    'rgba(255,255,255,0.03)'

  return (
    <motion.div
      whileHover={{ scale: 1.06, zIndex: 10 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => setSelectedDate(day.date, day)}
      style={{
        border: `1px solid ${borderColor}`,
        background: bgColor,
        outline: isToday ? '2px solid #fb923c' : 'none',
        outlineOffset: '2px',
        borderRadius: '12px',
        padding: '8px',
        cursor: 'pointer',
        minHeight: '80px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        gap: '2px'
      }}
    >
      {/* Date */}
      <span style={{
        fontSize: '14px',
        fontWeight: 'bold',
        color: isToday ? '#fb923c' : 'white'
      }}>
        {dayNum}
      </span>

      {/* Tithi */}
      {day.tithi && day.tithi !== 'N/A' && (
        <span style={{
          fontSize: '9px',
          color: '#fdba74',
          lineHeight: 1.2,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {day.tithi}
        </span>
      )}

      {/* Icons */}
      <div style={{ position: 'absolute', bottom: '4px', left: '4px', display: 'flex', gap: '2px' }}>
        {day.eventTypes?.map((type: string, i: number) =>
          EVENT_ICONS[type] ? (
            <span key={i} style={{ fontSize: '12px' }}>{EVENT_ICONS[type]}</span>
          ) : null
        )}
      </div>

      {/* Today dot */}
      {isToday && (
        <motion.div
          animate={{ scale: [1, 1.4, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            position: 'absolute', top: '6px', right: '6px',
            width: '8px', height: '8px',
            background: '#fb923c', borderRadius: '50%'
          }}
        />
      )}

      {/* Festival glow */}
      {primaryType === 'festival' && (
        <motion.div
          animate={{ opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            position: 'absolute', inset: 0,
            borderRadius: '12px',
            background: 'rgba(251,146,60,0.1)',
            pointerEvents: 'none'
          }}
        />
      )}
    </motion.div>
  )
}