import { NextRequest } from 'next/server'
import { draftReply } from '@/lib/ai/agents/reply-agent'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { incomingEmail, threadContext, instructions, tone = 'professional', provider, apiKey } = body
  
  if (!incomingEmail) {
    return Response.json({ error: 'Missing incomingEmail field' }, { status: 400 })
  }

  const effectiveApiKey =
    apiKey ||
    process.env.OPENROUTER_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.GEMINI_API_KEY

  if (!effectiveApiKey) {
    return Response.json({ error: 'API key is missing' }, { status: 400 })
  }

  const effectiveProvider = provider || (effectiveApiKey.startsWith('sk-or-') ? 'openrouter' : 'openai')
  
  try {
    const reply = await draftReply({
      incomingEmail,
      threadContext,
      instructions,
      tone,
      provider: effectiveProvider,
      apiKey: effectiveApiKey,
    })
    return Response.json({ body: reply })
  } catch (error: any) {
    console.error('AI Reply Error:', error)
    return Response.json({ error: error.message || 'Reply generation failed' }, { status: 500 })
  }
}
