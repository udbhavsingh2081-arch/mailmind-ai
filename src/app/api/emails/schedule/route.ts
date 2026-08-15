import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { scheduleEmail, cancelScheduledEmail } from '@/lib/scheduler'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user || !session.accessToken) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const { to, subject, body, scheduledAt } = await req.json()
  
  if (!to || !subject || !body || !scheduledAt) {
    return Response.json({ error: 'Missing required fields' }, { status: 400 })
  }
  
  try {
    const userEmail = session.user.email || 'guest@mailmind.ai'
    const dbUser = await prisma.user.upsert({
      where: { email: userEmail },
      update: {},
      create: {
        id: session.user.id,
        name: session.user.name || session.user.email?.split('@')[0] || 'User',
        email: userEmail,
      },
    })

    // Save email to database
    const email = await prisma.email.create({
      data: {
        userId: dbUser.id,
        to,
        from: session.user.email || '',
        subject,
        body,
        status: 'scheduled',
        scheduledAt: new Date(scheduledAt),
      },
    })
    
    // Schedule the send
    scheduleEmail({
      emailId: email.id,
      sendAt: new Date(scheduledAt),
      accessToken: session.accessToken!,
    })
    
    return Response.json({ emailId: email.id, status: 'scheduled', scheduledAt })
  } catch (error: any) {
    return Response.json({ error: error.message || 'Failed to schedule email' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const { emailId } = await req.json()
  
  if (!emailId) {
    return Response.json({ error: 'Email ID required' }, { status: 400 })
  }
  
  try {
    cancelScheduledEmail(emailId)
    await prisma.email.update({
      where: { id: emailId },
      data: { status: 'draft', scheduledAt: null },
    })
    return Response.json({ status: 'cancelled' })
  } catch (error: any) {
    return Response.json({ error: error.message || 'Failed to cancel' }, { status: 500 })
  }
}
