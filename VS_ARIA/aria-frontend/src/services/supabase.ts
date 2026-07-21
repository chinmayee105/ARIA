import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

// Panchang fetch
export async function getPanchang(date: string) {
  const { data } = await supabase
    .from('daily_panchang')
    .select('*')
    .eq('date', date)
    .single()
  return data
}

// Events fetch (date range)
export async function getEvents(startDate: string, endDate: string) {
  const { data } = await supabase
    .from('events')
    .select('*')
    .gte('date', startDate)
    .lte('date', endDate)
  return data || []
}

// Cultural stories fetch
export async function getCulturalStory(festival: string) {
  const { data } = await supabase
    .from('cultural_stories')
    .select('*')
    .eq('festival_name', festival)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()
  return data
}

// Recipes fetch
export async function getRecipes(festival: string) {
  const { data } = await supabase
    .from('recipes')
    .select('*')
    .eq('festival_name', festival)
  return data || []
}

// Mood log save
export async function saveMoodLog(userId: string, mood: string, energy: string) {
  const { data } = await supabase
    .from('mood_logs')
    .insert({ user_id: userId, mood, energy_level: energy })
  return data
}