import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { getThread } from '@/lib/gmail'

export async function GET(
  req: NextRequest,
  ctx: RouteContext<'/api/gmail/threads/[threadId]'>
) {
  const session = await auth()
  if (!session?.user || !session.accessToken) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const { threadId } = await ctx.params
  
  try {
    const messages = await getThread(session.accessToken, threadId)
    return Response.json({ messages })
  } catch (error: any) {
    return Response.json({ error: error.message || 'Failed to fetch thread' }, { status: 500 })
  }
}
