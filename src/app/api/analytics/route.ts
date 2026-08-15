import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  try {
    const userId = session.user.id
    
    const totalSent = await prisma.email.count({
      where: { userId, status: 'sent' },
    })
    
    const totalReplies = await prisma.analytics.count({
      where: { userId, replyReceived: true },
    })
    
    const interested = await prisma.analytics.count({
      where: { userId, category: 'interested' },
    })
    
    const neutral = await prisma.analytics.count({
      where: { userId, category: 'neutral' },
    })
    
    const notInterested = await prisma.analytics.count({
      where: { userId, category: 'not_interested' },
    })
    
    const pendingScheduled = await prisma.email.count({
      where: { userId, status: 'scheduled' },
    })
    
    const replyRate = totalSent > 0 ? (totalReplies / totalSent) * 100 : 0
    const conversionRate = totalSent > 0 ? (interested / totalSent) * 100 : 0
    
    return Response.json({
      totalSent,
      totalReplies,
      interested,
      neutral,
      notInterested,
      replyRate: Math.round(replyRate * 10) / 10,
      conversionRate: Math.round(conversionRate * 10) / 10,
      pendingScheduled,
    })
  } catch (error: any) {
    return Response.json({ error: error.message || 'Failed to fetch analytics' }, { status: 500 })
  }
}
