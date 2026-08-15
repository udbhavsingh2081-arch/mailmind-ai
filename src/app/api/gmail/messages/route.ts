import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { fetchEmails, sendEmail } from '@/lib/gmail'
import { prisma } from '@/lib/prisma'

const starterEmails = [
  {
    from: 'sarah@techstartup.com',
    to: 'udbhavsingh2081@gmail.com',
    subject: 'Re: Partnership & Integration Opportunity',
    body: `Hi Udbhav,

Thank you for reaching out regarding the partnership and integration opportunity with MailMind AI.

We've been reviewing your product overview and we are very impressed with the AI agent architecture, especially the autonomous follow-up capabilities.

Would you have 15 minutes available next Tuesday or Wednesday afternoon for a quick video call to discuss next steps?

Best regards,
Sarah Chen
VP of Product, TechStartup Inc.`,
    folder: 'inbox',
    isStarred: true,
    isDraft: false,
    isTrash: false,
    status: 'sent',
  },
  {
    from: 'john@acmecorp.com',
    to: 'udbhavsingh2081@gmail.com',
    subject: 'Meeting Next Week regarding Proposal',
    body: `Hey Udbhav,

Hope you are having a great week.

I reviewed the email proposal you sent over yesterday. The feature breakdown looks solid. Could we schedule a 20-minute call next week to talk through pricing details and team seat options?

Let me know what times work best for you.

Best,
John Smith
Director of Sales, Acme Corp`,
    folder: 'inbox',
    isStarred: false,
    isDraft: false,
    isTrash: false,
    status: 'sent',
  },
  {
    from: 'recruiting@techcorp.io',
    to: 'udbhavsingh2081@gmail.com',
    subject: 'Software Engineering Application Update',
    body: `Dear Udbhav,

Thank you for applying for the Software Engineering role at TechCorp.

Our engineering team reviewed your profile and recent projects. We would like to invite you to complete a 45-minute technical assessment.

Please confirm if you are available to complete this by Friday evening.

Best regards,
TechCorp Recruiting Team`,
    folder: 'inbox',
    isStarred: false,
    isDraft: false,
    isTrash: false,
    status: 'sent',
  },
]

export async function GET(req: NextRequest) {
  const session = await auth()
  const searchParams = req.nextUrl.searchParams
  const folder = searchParams.get('folder') || 'inbox'
  
  // 1. Fetch live emails from Gmail API if session or account token exists
  if (session?.user?.id || session?.accessToken) {
    const account = session?.user?.id
      ? await prisma.account.findFirst({
          where: { userId: session.user.id, provider: 'google' },
        })
      : null

    const token = session?.accessToken || account?.access_token
    if (token) {
      try {
        const liveEmails = await fetchEmails(token, 30, account?.refresh_token ?? undefined, folder)
        if (liveEmails.length > 0) {
          return Response.json({ emails: liveEmails, source: 'gmail_api' })
        }
      } catch (error: any) {
        console.warn('Gmail API fetch failed, falling back to local DB:', error?.message)
      }
    }
  }

  // 2. Fetch emails stored in SQLite database
  try {
    let dbEmails = await prisma.email.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    })

    // If database has 0 emails, auto-seed starter emails so inbox is never empty
    if (dbEmails.length === 0) {
      const userEmail = session?.user?.email || 'guest@mailmind.ai'
      const dbUser = await prisma.user.upsert({
        where: { email: userEmail },
        update: {},
        create: {
          id: session?.user?.id || 'guest',
          name: session?.user?.name || session?.user?.email?.split('@')[0] || 'Guest User',
          email: userEmail,
        },
      })
      const finalUserId = dbUser.id

      await prisma.email.createMany({
        data: starterEmails.map((e: any) => ({
          userId: finalUserId,
          to: e.to,
          from: e.from,
          subject: e.subject,
          body: e.body,
          folder: e.folder,
          isStarred: e.isStarred,
          isDraft: e.isDraft,
          isTrash: e.isTrash,
          status: e.status,
        })),
      })

      dbEmails = await prisma.email.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
      })
    }

    const formattedEmails = dbEmails.map((e: any) => ({
      id: e.id,
      threadId: e.threadId || `t-${e.id}`,
      from: e.from || 'me',
      fromName: e.from ? e.from.split('@')[0] : 'Me',
      to: e.to,
      subject: e.subject,
      snippet: e.body.slice(0, 100),
      body: e.body,
      date: e.createdAt.toISOString(),
      labelIds: [e.folder.toUpperCase()],
      isRead: true,
      isStarred: e.isStarred,
      isDraft: e.isDraft,
      isTrash: e.isTrash,
      folder: e.folder,
    }))

    return Response.json({ emails: formattedEmails, source: 'database' })
  } catch (error: any) {
    console.error('Database email fetch error:', error)
    return Response.json({ emails: [], error: error.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const session = await auth()
  const { to, subject, body, isDraft, scheduledAt } = await req.json()
  
  if (!to || !subject || !body) {
    return Response.json({ error: 'Missing required fields' }, { status: 400 })
  }
  
  let messageId: string | null = null

  // If user is connected via Gmail OAuth, send email directly through Gmail API
  if (session?.accessToken && !isDraft && !scheduledAt) {
    try {
      messageId = await sendEmail(session.accessToken, to, subject, body)
    } catch (error: any) {
      console.warn('Gmail API send failed, saving to DB:', error?.message)
    }
  }

  try {
    const userEmail = session?.user?.email || 'guest@mailmind.ai'
    const dbUser = await prisma.user.upsert({
      where: { email: userEmail },
      update: {},
      create: {
        id: session?.user?.id || 'guest',
        name: session?.user?.name || session?.user?.email?.split('@')[0] || 'Guest User',
        email: userEmail,
      },
    })
    const finalUserId = dbUser.id

    // Save email record in SQLite database
    const newEmail = await prisma.email.create({
      data: {
        userId: finalUserId,
        to,
        from: session?.user?.email || 'udbhavsingh2081@gmail.com',
        subject,
        body,
        status: isDraft ? 'draft' : scheduledAt ? 'scheduled' : 'sent',
        folder: isDraft ? 'drafts' : scheduledAt ? 'scheduled' : 'sent',
        isDraft: Boolean(isDraft),
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        sentAt: isDraft || scheduledAt ? null : new Date(),
        gmailMessageId: messageId,
      },
    })

    return Response.json({
      messageId: newEmail.id,
      email: {
        id: newEmail.id,
        threadId: `t-${newEmail.id}`,
        from: newEmail.from,
        fromName: newEmail.from.split('@')[0],
        to: newEmail.to,
        subject: newEmail.subject,
        snippet: newEmail.body.slice(0, 100),
        body: newEmail.body,
        date: newEmail.createdAt.toISOString(),
        labelIds: [newEmail.folder.toUpperCase()],
        isRead: true,
        isStarred: false,
        folder: newEmail.folder,
      },
      status: newEmail.status,
    })
  } catch (error: any) {
    console.error('Save email error:', error)
    return Response.json({ error: error.message || 'Failed to save email' }, { status: 500 })
  }
}
