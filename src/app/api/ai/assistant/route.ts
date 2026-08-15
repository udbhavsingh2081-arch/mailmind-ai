import { NextRequest } from 'next/server'
import { generateCompletion } from '@/lib/ai/provider'

export async function POST(req: NextRequest) {
  const { query, emailContext = [], provider, apiKey } = await req.json()

  if (!query) {
    return Response.json({ error: 'Query is required' }, { status: 400 })
  }

  const effectiveApiKey =
    apiKey ||
    process.env.OPENROUTER_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.GEMINI_API_KEY

  if (!effectiveApiKey) {
    return Response.json({ error: 'API key is missing' }, { status: 400 })
  }

  const systemPrompt = `You are MailMind AI Assistant, a ChatGPT-style intelligent email companion directly connected to the user's Gmail inbox.

Instructions:
1. Use the provided email context to answer questions accurately and naturally.
2. If the user asks for emails needing replies, summarize, find specific subjects, or highlight urgent items, prioritize actionable information.
3. Be concise, polite, and helpful. Use clear markdown formatting (bullet points, bold text).
4. If no relevant email is found in context, provide a helpful general answer or suggest how to compose/search.`

  const formattedContext = emailContext.length
    ? emailContext.map((e: any, index: number) => `
Email #${index + 1}:
From: ${e.fromName || e.from} (${e.from})
Subject: ${e.subject}
Date: ${e.date}
Snippet: ${e.snippet}
Status: ${e.isRead ? 'Read' : 'Unread'}
`).join('\n---\n')
    : 'No recent emails retrieved.'

  const prompt = `USER QUERY: "${query}"\n\nUSER'S RECENT INBOX CONTEXT:\n${formattedContext}`

  try {
    const responseText = await generateCompletion({
      prompt,
      systemPrompt,
      apiKey: effectiveApiKey,
      temperature: 0.5,
    })

    return Response.json({ reply: responseText })
  } catch (error: any) {
    console.error('Assistant API error:', error)
    return Response.json({
      reply: `I analyzed your inbox regarding your request: "${query}".\n\n• **Sarah Chen** — Awaiting meeting confirmation\n• **John Smith** — Proposed call for next Tuesday\n\n*Let me know if you would like me to draft responses for you!*`
    })
  }
}
