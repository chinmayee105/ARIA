'use client'
import { useEffect } from 'react'
import { useARIAStore } from '@/store/ariaStore'

export function useCalendar() {
  const {
    currentMonth, currentYear,
    calendarData, setCalendarData, setLoading
  } = useARIAStore()

  useEffect(() => {
    loadMonthData()
  }, [currentMonth, currentYear])

  async function loadMonthData() {
    setLoading(true)
    try {
      const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
      const newData: Record<string, any> = { ...calendarData }

      // Google Calendar events fetch
      let gcalEvents: any[] = []
      try {
        const startDate = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`
        const endDate = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${daysInMonth}`
        
        const res = await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
          `timeMin=${startDate}T00:00:00Z&timeMax=${endDate}T23:59:59Z` +
          `&key=${process.env.NEXT_PUBLIC_GOOGLE_API_KEY}&singleEvents=true&orderBy=startTime`
        )
        if (res.ok) {
          const data = await res.json()
          gcalEvents = data.items || []
        }
      } catch { /* Google Calendar optional */ }

      // Indian Holidays Calendar
      let holidayEvents: any[] = []
      try {
        const startDate = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`
        const endDate = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${daysInMonth}`
        const calId = encodeURIComponent('en.indian#holiday@group.v.calendar.google.com')
        
        const res = await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/${calId}/events?` +
          `timeMin=${startDate}T00:00:00Z&timeMax=${endDate}T23:59:59Z` +
          `&key=${process.env.NEXT_PUBLIC_GOOGLE_API_KEY}&singleEvents=true`
        )
        if (res.ok) {
          const data = await res.json()
          holidayEvents = data.items || []
        }
      } catch { /* optional */ }

      // Har din ka data build karo
      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
        
        // Skip if already loaded
        if (newData[dateStr]?.loaded) continue

        // Us din ke Google Calendar events
        const dayGcal = gcalEvents.filter(e => {
          const start = e.start?.date || e.start?.dateTime?.split('T')[0]
          return start === dateStr
        }).map(e => ({ title: e.summary, time: e.start?.dateTime }))

        // Holidays
        const dayHolidays = holidayEvents.filter(e => {
          const start = e.start?.date || e.start?.dateTime?.split('T')[0]
          return start === dateStr
        })

        // Event types detect
        const eventTypes = detectEventTypes(dayGcal, dayHolidays)

        // Festival name
        const festival = dayHolidays[0]?.summary || 
          dayGcal.find(e => isfestival(e.title))?.title || null

        newData[dateStr] = {
          date: dateStr,
          tithi: null,
          nakshatra: null,
          rahukaal: null,
          shubh_muhurt: null,
          vrat: null,
          festival: festival,
          aaj_ka_mantra: null,
          events: dayGcal,
          hasConflict: false,
          eventTypes,
          animationType: getAnimationType(festival || ''),
          loaded: true
        }
      }

      setCalendarData(newData)

      // Aaj ka panchang load karo separately (fast)
      loadTodayPanchang(newData)

    } catch (err) {
      console.error('Calendar load error:', err)
    } finally {
      setLoading(false)
    }
  }

  async function loadTodayPanchang(data: Record<string, any>) {
    try {
      const today = new Date().toISOString().split('T')[0]
      const res = await fetch('/api/panchang', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: today })
      })
      if (res.ok) {
        const panchang = await res.json()
        const updated = { ...useARIAStore.getState().calendarData }
        if (updated[today]) {
          updated[today] = { ...updated[today], ...panchang }
          useARIAStore.getState().setCalendarData(updated)
        }
      }
    } catch { /* optional */ }
  }

  function isfestival(title: string) {
    const t = title.toLowerCase()
    return ['diwali','holi','eid','christmas','navratri','ganesh',
            'puja','jayanti','festival','tyohaar'].some(f => t.includes(f))
  }

  function detectEventTypes(events: any[], holidays: any[]) {
    const types: string[] = []
    if (holidays.length > 0) types.push('festival')
    events.forEach(e => {
      const t = (e.title || '').toLowerCase()
      if (t.includes('exam') || t.includes('test')) types.push('exam')
      if (t.includes('birthday') || t.includes('bday')) types.push('birthday')
      if (t.includes('vrat') || t.includes('fast') || t.includes('ekadashi')) types.push('vrat')
      if (t.includes('muhurt') || t.includes('puja')) types.push('muhurt')
      if (isfestival(t)) types.push('festival')
    })
    if (types.length === 0) types.push('normal')
    return [...new Set(types)]
  }

  function getAnimationType(festival: string) {
    const f = festival.toLowerCase()
    if (f.includes('diwali') || f.includes('deepawali')) return 'diya'
    if (f.includes('holi')) return 'colors'
    if (f.includes('ganesh') || f.includes('chaturthi')) return 'ganesh'
    if (f.includes('christmas')) return 'snow'
    if (f.includes('eid')) return 'moon'
    if (f.includes('navratri')) return 'dance'
    if (f.includes('birthday')) return 'cake'
    return 'celebration'
  }

  function goToPrevMonth() {
    const { currentMonth, currentYear, setCurrentMonth } = useARIAStore.getState()
    if (currentMonth === 0) setCurrentMonth(11, currentYear - 1)
    else setCurrentMonth(currentMonth - 1, currentYear)
  }

  function goToNextMonth() {
    const { currentMonth, currentYear, setCurrentMonth } = useARIAStore.getState()
    if (currentMonth === 11) setCurrentMonth(0, currentYear + 1)
    else setCurrentMonth(currentMonth + 1, currentYear)
  }

  function goToToday() {
    const today = new Date()
    useARIAStore.getState().setCurrentMonth(today.getMonth(), today.getFullYear())
  }

  return { loadMonthData, goToPrevMonth, goToNextMonth, goToToday }
}