// api/chat.js — Vercel Serverless Function
// This runs on the server, keeping your Anthropic API key secret.
// Deployed automatically when you push to Vercel.

export const config = { runtime: 'edge' }

const SYSTEM_PROMPT = `You are Jaguar AI — a strategic co-pilot for founders raising pre-seed funding.

You help with:
- Identifying and ranking investors for a specific raise
- Building warm intro paths and network graphs
- Drafting outreach emails and follow-ups
- Analyzing pitch decks and documents
- Fundraising strategy and sequencing

Respond with founder-level judgment. Be direct, specific, and actionable.
When listing investors or paths, use structured formats (numbered lists, rankings).
When asked to analyze a document, be thorough and highlight the most important points.`

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return new Response('ANTHROPIC_API_KEY not configured', { status: 500 })
  }

  let body
  try {
    body = await req.json()
  } catch {
    return new Response('Invalid JSON', { status: 400 })
  }

  const { messages, system } = body
  if (!messages || !Array.isArray(messages)) {
    return new Response('messages array required', { status: 400 })
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':         'application/json',
        'x-api-key':            apiKey,
        'anthropic-version':    '2023-06-01',
      },
      body: JSON.stringify({
        model:      'claude-sonnet-4-20250514',
        max_tokens: 2048,
        system:     system || SYSTEM_PROMPT,
        messages,
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      return new Response(err, { status: response.status })
    }

    const data = await response.json()
    return new Response(JSON.stringify(data), {
      headers: {
        'Content-Type':                'application/json',
        'Access-Control-Allow-Origin': '*',
      }
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 })
  }
}
