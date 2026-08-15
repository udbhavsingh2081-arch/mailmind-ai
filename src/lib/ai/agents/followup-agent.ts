import { generateCompletion, type AIProvider } from '../provider';

export interface FollowUpOptions {
  originalEmail: {
    to: string;
    subject: string;
    body: string;
    sentAt: string;
  };
  threadContext?: string;
  daysSinceLastEmail: number;
  followUpNumber: number;
  provider: AIProvider;
  apiKey: string;
}

export interface GeneratedFollowUp {
  subject: string;
  body: string;
}

const FOLLOWUP_SYSTEM_PROMPT = `You are an expert at writing follow-up emails that are polite, professional, and effective.

Rules:
1. Reference the original email naturally without being pushy
2. For 1st follow-up: Gentle reminder, add new value or angle
3. For 2nd follow-up: Slightly more direct, offer to help or provide additional info
4. For 3rd+ follow-up: Brief and respectful, offer a final touchpoint or graceful exit
5. Each follow-up should feel unique, not copy-pasted
6. Include a clear call-to-action
7. Keep it concise - shorter than the original email
8. Subject line should reference the original thread (e.g., "Re: " or "Following up: ")

You MUST respond with valid JSON:
{"subject": "Your subject line", "body": "Your follow-up email body"}

Do NOT include any text outside the JSON object.`;

export async function generateFollowUp(options: FollowUpOptions): Promise<GeneratedFollowUp> {
  const prompt = `Generate follow-up #${options.followUpNumber} for this email:

Original email to: ${options.originalEmail.to}
Original subject: ${options.originalEmail.subject}
Original body:
${options.originalEmail.body}

Sent: ${options.originalEmail.sentAt}
Days since last email: ${options.daysSinceLastEmail}
Follow-up number: ${options.followUpNumber}
${options.threadContext ? `\nThread context:\n${options.threadContext}` : ''}`;

  const result = await generateCompletion({
    prompt,
    systemPrompt: FOLLOWUP_SYSTEM_PROMPT,
    provider: options.provider,
    apiKey: options.apiKey,
  });

  try {
    const cleaned = result.replace(/```json\n?|```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return {
      subject: `Re: ${options.originalEmail.subject}`,
      body: result,
    };
  }
}

export function shouldFollowUp(options: {
  daysSinceLastEmail: number;
  maxFollowUps: number;
  currentFollowUpCount: number;
  minDaysBetweenFollowUps?: number;
}): boolean {
  const minDays = options.minDaysBetweenFollowUps ?? 3;
  if (options.currentFollowUpCount >= options.maxFollowUps) return false;
  if (options.daysSinceLastEmail < minDays) return false;
  return true;
}
