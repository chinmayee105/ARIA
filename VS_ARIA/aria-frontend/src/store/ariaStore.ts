import { create } from 'zustand'

interface CalendarDay {
  date: string
  tithi?: string
  nakshatra?: string
  rahukaal?: string
  shubh_muhurt?: string
  vrat?: string
  festival?: string
  aaj_ka_mantra?: string
  yoga?: string
  events: any[]
  hasConflict: boolean
  eventTypes: string[]
  animationType?: string
  loaded?: boolean
}

interface ARIAStore {
  selectedDate: string | null
  selectedDay: CalendarDay | null
  currentMonth: number
  currentYear: number
  calendarData: Record<string, CalendarDay>
  isModalOpen: boolean
  isVoiceActive: boolean
  isLoading: boolean
  language: string
  ageGroup: string
  ariaResponse: string | null

  setSelectedDate: (date: string, day: CalendarDay) => void
  setCurrentMonth: (month: number, year: number) => void
  setCalendarData: (data: Record<string, CalendarDay>) => void
  setModalOpen: (open: boolean) => void
  setVoiceActive: (active: boolean) => void
  setLoading: (loading: boolean) => void
  setLanguage: (lang: string) => void
  setAgeGroup: (group: string) => void
  setAriaResponse: (response: string | null) => void
}

export const useARIAStore = create<ARIAStore>((set) => ({
  selectedDate: null,
  selectedDay: null,
  currentMonth: new Date().getMonth(),
  currentYear: new Date().getFullYear(),
  calendarData: {},
  isModalOpen: false,
  isVoiceActive: false,
  isLoading: false,
  language: 'hindi',
  ageGroup: 'all',
  ariaResponse: null,

  setSelectedDate: (date, day) => {
    // Validate day object — must have date field
    if (!day || !day.date || typeof day.date !== 'string') return
    set({ selectedDate: date, selectedDay: day, isModalOpen: true })
  },
  setCurrentMonth: (month, year) => set({ currentMonth: month, currentYear: year }),
  setCalendarData: (data) => set({ calendarData: data }),
  setModalOpen: (open) => set({ isModalOpen: open, selectedDay: open ? undefined : null }),
  setVoiceActive: (active) => set({ isVoiceActive: active }),
  setLoading: (loading) => set({ isLoading: loading }),
  setLanguage: (lang) => set({ language: lang }),
  setAgeGroup: (group) => set({ ageGroup: group }),
  setAriaResponse: (response) => set({ ariaResponse: response }),
}))