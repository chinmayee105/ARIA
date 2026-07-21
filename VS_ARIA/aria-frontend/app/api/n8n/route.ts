import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { endpoint, payload } = body

    const res = await fetch(`http://localhost:5678/webhook/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    const text = await res.text()

    // Empty response handle karo
    if (!text || text.trim() === '') {
      return NextResponse.json({ 
        response: 'ARIA ne process kiya!', 
        status: 'ok' 
      })
    }

    try {
      const data = JSON.parse(text)
      return NextResponse.json(data)
    } catch {
      return NextResponse.json({ response: text })
    }

  } catch (err: any) {
    console.error('N8N Error:', err.message)
    // Connection refused — n8n not running
    if (err.message?.includes('ECONNREFUSED')) {
      return NextResponse.json(
        { error: 'n8n running nahi hai! Terminal mein n8n start karo.' },
        { status: 503 }
      )
    }
    return NextResponse.json(
      { error: err.message || 'Unknown error' },
      { status: 500 }
    )
  }
}