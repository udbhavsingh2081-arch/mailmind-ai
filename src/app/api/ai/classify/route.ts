import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { classifyReply } from '@/lib/ai/agents/analytics-agent'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const { emailContent, provider = 'gemini', apiKey } = await req.json()
  
  if (!emailContent || !apiKey) {
    return Response.json({ error: 'Missing required fields' }, { status: 400 })
  }
  
  try {
    const result = await classifyReply(emailContent, provider, apiKey)
    return Response.json(result)
  } catch (error: any) {
    return Response.json({ error: error.message || 'Classification failed' }, { status: 500 })
  }
}
