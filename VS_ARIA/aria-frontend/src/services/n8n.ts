async function post(endpoint: string, payload: any) {
  try {
    const res = await fetch('/api/n8n', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint, payload })
    })
    if (!res.ok) throw new Error(`Error: ${res.status}`)
    return await res.json()
  } catch (err) {
    console.error(`N8N call failed [${endpoint}]:`, err)
    throw err
  }
}

export const n8nAPI = {
  addEvent: (userInput: string) =>
    post('add-event', { userInput }),

  voiceCommand: (command: string, language = 'hindi') =>
    post('aria-voice', { command, language }),

  recipeStory: (festival: string, type = 'both', ageGroup = 'all', language = 'hindi') =>
    post('recipe-story', { festival, type, age_group: ageGroup, language }),

  achievement: (name: string, achievement: string, category: string) =>
    post('smart-event', { type: 'achievement', name, achievement, category, user_id: 'user_001', family_id: 'family_001' }),

  familyNotify: (senderName: string, message: string, eventType: string) =>
    post('smart-event', { type: 'family', sender_name: senderName, message, event_type: eventType }),

  culturalStory: (festival: string, language = 'hindi') =>
    post('smart-event', { type: 'cultural_story', festival, language }),

  translate: (title: string, content: string, language: string) =>
    post('smart-event', { type: 'translate', title, content, language }),

  moodCheck: (name: string, mood: string, energy: string, events: string) =>
    post('mood-check', { name, mood, energy, events, user_id: 'user_001' }),
}