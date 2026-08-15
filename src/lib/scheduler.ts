import { prisma } from './prisma';
import { sendEmail } from './gmail';

// In-memory job store for scheduled emails
const scheduledJobs = new Map<string, NodeJS.Timeout>();

export interface ScheduleEmailOptions {
  emailId: string;
  sendAt: Date;
  accessToken: string;
}

/**
 * Schedule an email to be sent at a future time.
 * Stores a setTimeout reference in memory.
 */
export function scheduleEmail(options: ScheduleEmailOptions): boolean {
  const { emailId, sendAt, accessToken } = options;
  const delay = sendAt.getTime() - Date.now();
  
  if (delay <= 0) {
    // Time already passed, send immediately
    executeSend(emailId, accessToken);
    return true;
  }
  
  // Cancel existing schedule for this email if any
  cancelScheduledEmail(emailId);
  
  const timeout = setTimeout(() => {
    executeSend(emailId, accessToken);
    scheduledJobs.delete(emailId);
  }, delay);
  
  scheduledJobs.set(emailId, timeout);
  return true;
}

/**
 * Cancel a previously scheduled email.
 */
export function cancelScheduledEmail(emailId: string): boolean {
  const existing = scheduledJobs.get(emailId);
  if (existing) {
    clearTimeout(existing);
    scheduledJobs.delete(emailId);
    return true;
  }
  return false;
}

/**
 * Get count of currently scheduled emails.
 */
export function getScheduledCount(): number {
  return scheduledJobs.size;
}

/**
 * Execute the actual email send.
 */
async function executeSend(emailId: string, accessToken: string): Promise<void> {
  try {
    const email = await prisma.email.findUnique({ where: { id: emailId } });
    if (!email || email.status === 'sent') return;
    
    const gmailMessageId = await sendEmail(
      accessToken,
      email.to,
      email.subject,
      email.body,
    );
    
    await prisma.email.update({
      where: { id: emailId },
      data: {
        status: 'sent',
        sentAt: new Date(),
        gmailMessageId,
      },
    });
  } catch (error) {
    console.error(`Failed to send scheduled email ${emailId}:`, error);
    await prisma.email.update({
      where: { id: emailId },
      data: { status: 'failed' },
    });
  }
}

/**
 * On server start, re-queue any emails that were scheduled but not yet sent.
 * NOTE: For MVP, this won't survive server restarts since we use in-memory storage.
 */
export async function rehydrateScheduledEmails(accessToken: string): Promise<number> {
  const pendingEmails = await prisma.email.findMany({
    where: {
      status: 'scheduled',
      scheduledAt: { gt: new Date() },
    },
  });
  
  for (const email of pendingEmails) {
    if (email.scheduledAt) {
      scheduleEmail({
        emailId: email.id,
        sendAt: email.scheduledAt,
        accessToken,
      });
    }
  }
  
  return pendingEmails.length;
}
