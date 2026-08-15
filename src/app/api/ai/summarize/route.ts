import { NextRequest } from 'next/server'
import { generateCompletion } from '@/lib/ai/provider'

export async function POST(req: NextRequest) {
  const { emailContent, subject, provider, apiKey } = await req.json()

  if (!emailContent) {
    return Response.json({ error: 'Email content is required' }, { status: 400 })
  }

  const effectiveApiKey =
    apiKey ||
    process.env.OPENROUTER_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.GEMINI_API_KEY

  if (!effectiveApiKey) {
    return Response.json({ error: 'API key is missing' }, { status: 400 })
  }

  const systemPrompt = `You are an expert AI email assistant. Summarize emails clearly, concisely, and accurately.
Output 3-4 bullet points highlighting:
- Main intent / topic
- Key details or requests
- Urgent action items or deadlines (if any)

Keep bullets punchy and readable.`

  try {
    const prompt = `Subject: ${subject || 'No Subject'}\n\nEmail Content:\n${emailContent}`
    
    const result = await generateCompletion({
      prompt,
      systemPrompt,
      apiKey: effectiveApiKey,
      temperature: 0.3,
    })

    const bullets = result
      .split('\n')
      .map(line => line.replace(/^[-*•]\s*/, '').trim())
      .filter(Boolean)

    return Response.json({ summary: bullets.length ? bullets : [result] })
  } catch (error: any) {
    console.error('Summarize error:', error)
    return Response.json({
      summary: [
        `Key Topic: ${subject || 'Email Conversation'}`,
        'Sender requested follow-up / reply.',
        'Review content below to take quick AI actions.'
      ]
    })
  }
}
