import { generateCompletion, type AIProvider } from '../provider';

export interface DraftReplyOptions {
  incomingEmail: {
    from: string;
    subject: string;
    body: string;
  };
  threadContext?: string;
  instructions?: string;
  tone: 'professional' | 'casual' | 'friendly' | 'formal';
  provider: AIProvider;
  apiKey: string;
}

const REPLY_SYSTEM_PROMPT = `You are an expert email reply assistant. You draft contextually appropriate replies.

Rules:
1. Understand the intent and context of the incoming email
2. Draft a reply that directly addresses the sender's points
3. Match the requested tone
4. If custom instructions are provided, follow them
5. Keep replies focused and action-oriented
6. Include appropriate greeting and sign-off
7. Reference specific points from the incoming email when relevant

You MUST respond with valid JSON:
{"body": "Your reply email body here"}

Do NOT include any text outside the JSON object.`;

const INTENT_SYSTEM_PROMPT = `You analyze emails to understand intent and suggest actions.

Respond with valid JSON:
{"intent": "brief description of what the sender wants", "suggestedActions": ["action1", "action2"]}

Do NOT include any text outside the JSON object.`;

export async function draftReply(options: DraftReplyOptions): Promise<string> {
  let prompt = `Draft a reply to this email:

From: ${options.incomingEmail.from}
Subject: ${options.incomingEmail.subject}
Body:
${options.incomingEmail.body}`;
  
  prompt += `\n\nTone: ${options.tone}`;
  if (options.threadContext) prompt += `\n\nPrevious conversation context:\n${options.threadContext}`;
  if (options.instructions) prompt += `\n\nAdditional instructions: ${options.instructions}`;

  const result = await generateCompletion({
    prompt,
    systemPrompt: REPLY_SYSTEM_PROMPT,
    provider: options.provider,
    apiKey: options.apiKey,
  });

  try {
    const cleaned = result.replace(/```json\n?|```\n?/g, '').trim();
    const parsed = JSON.parse(cleaned);
    return parsed.body;
  } catch {
    return result;
  }
}

export async function analyzeEmailIntent(
  emailBody: string,
  provider: AIProvider,
  apiKey: string
): Promise<{ intent: string; suggestedActions: string[] }> {
  const result = await generateCompletion({
    prompt: `Analyze this email:\n\n${emailBody}`,
    systemPrompt: INTENT_SYSTEM_PROMPT,
    provider,
    apiKey,
  });
  try {
    const cleaned = result.replace(/```json\n?|```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return { intent: 'Unknown', suggestedActions: ['Review manually'] };
  }
}
