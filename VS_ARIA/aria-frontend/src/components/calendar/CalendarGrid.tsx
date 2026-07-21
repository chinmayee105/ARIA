'use client'
import { motion } from 'framer-motion'
import { useARIAStore } from '@/store/ariaStore'
import { useCalendar } from '@/hooks/useCalendar'
import DayCell from './DayCell'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

export default function CalendarGrid() {
  const { currentMonth, currentYear, calendarData, isLoading } = useARIAStore()
  const { goToPrevMonth, goToNextMonth, goToToday } = useCalendar()

  // Month ke pehle din ka weekday
  const firstDay = new Date(currentYear, currentMonth, 1).getDay()
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
  const today = new Date().toISOString().split('T')[0]

  // Grid cells banao
  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    cells.push(calendarData[dateStr] || { date: dateStr, events: [], eventTypes: ['normal'], hasConflict: false })
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-4">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={goToPrevMonth}
          className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xl"
        >
          ‹
        </motion.button>

        <div className="text-center">
          <h2 className="text-3xl font-bold text-white">
            {MONTHS[currentMonth]} {currentYear}
          </h2>
          <button
            onClick={goToToday}
            className="text-sm text-orange-300 hover:text-orange-200 mt-1"
          >
            Today
          </button>
        </div>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={goToNextMonth}
          className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xl"
        >
          ›
        </motion.button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-2">
        {DAYS.map(day => (
          <div key={day} className="text-center text-xs font-bold text-orange-300 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="flex items-center justify-center h-96">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-4 border-orange-400 border-t-transparent rounded-full"
          />
        </div>
      ) : (
        /* Calendar Grid */
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, idx) => (
            <div key={idx}>
              {day ? (
                <DayCell
                  day={day}
                  isToday={day.date === today}
                />
              ) : (
                <div className="h-20 rounded-xl" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}