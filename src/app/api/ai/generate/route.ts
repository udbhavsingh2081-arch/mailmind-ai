import { NextRequest } from 'next/server'
import { generateEmail } from '@/lib/ai/agents/copywriting-agent'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { prompt, tone = 'professional', recipientName, recipientCompany, provider, apiKey } = body
  
  if (!prompt) {
    return Response.json({ error: 'Prompt is required' }, { status: 400 })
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
    const result = await generateEmail({
      prompt,
      tone,
      recipientName,
      recipientCompany,
      provider: effectiveProvider,
      apiKey: effectiveApiKey,
    })
    return Response.json(result)
  } catch (error: any) {
    console.error('AI Generate Error:', error)
    return Response.json({ error: error.message || 'Generation failed' }, { status: 500 })
  }
}
