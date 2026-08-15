import { generateCompletion, type AIProvider } from '../provider';

export type SentimentCategory = 'interested' | 'neutral' | 'not_interested';

const CLASSIFY_SYSTEM_PROMPT = `You are an email analytics expert. Classify email replies by the sender's interest level.

Categories:
- "interested": The sender shows positive intent (e.g., "Let's talk", "Sounds good", "Book a demo", "Tell me more", "I'd love to", agreeing to a meeting)
- "neutral": The sender is non-committal (e.g., "Maybe later", "I'll think about it", "Not sure yet", asking clarifying questions without commitment)
- "not_interested": The sender shows negative intent (e.g., "Not interested", "Remove me", "No thanks", "Please unsubscribe", declining offers)

Respond with valid JSON:
{"category": "interested|neutral|not_interested", "confidence": 0.0-1.0, "reason": "brief explanation"}

Do NOT include any text outside the JSON object.`;

const FOLLOWUP_SYSTEM_PROMPT = `You analyze email threads to determine if a follow-up is needed.

Consider:
- Time since last message
- Whether the conversation has a clear next step
- If the recipient has gone silent
- The nature of the original outreach

Respond with valid JSON:
{"needed": true/false, "reason": "brief explanation", "suggestedDelay": number_of_days}

Do NOT include any text outside the JSON object.`;

export async function classifyReply(
  emailContent: string,
  provider: AIProvider,
  apiKey: string
): Promise<{ category: SentimentCategory; confidence: number; reason: string }> {
  const result = await generateCompletion({
    prompt: `Classify this email reply:\n\n${emailContent}`,
    systemPrompt: CLASSIFY_SYSTEM_PROMPT,
    provider,
    apiKey,
  });
  try {
    const cleaned = result.replace(/```json\n?|```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return { category: 'neutral', confidence: 0.5, reason: 'Could not classify' };
  }
}

export async function detectFollowUpNeeded(
  thread: { messages: string[]; lastReplyDate: Date },
  provider: AIProvider,
  apiKey: string
): Promise<{ needed: boolean; reason: string; suggestedDelay: number }> {
  const daysSinceReply = Math.floor(
    (Date.now() - thread.lastReplyDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  const prompt = `Email thread context:\n${thread.messages.join('\n---\n')}\n\nDays since last reply: ${daysSinceReply}`;
  const result = await generateCompletion({
    prompt,
    systemPrompt: FOLLOWUP_SYSTEM_PROMPT,
    provider,
    apiKey,
  });
  try {
    const cleaned = result.replace(/```json\n?|```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return { needed: daysSinceReply > 5, reason: 'Default follow-up check', suggestedDelay: 3 };
  }
}
