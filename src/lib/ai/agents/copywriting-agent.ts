import { generateCompletion, type AIProvider } from '../provider';

export interface GenerateEmailOptions {
  prompt: string;
  tone: 'professional' | 'casual' | 'friendly' | 'formal';
  context?: string;
  recipientName?: string;
  recipientCompany?: string;
  provider: AIProvider;
  apiKey: string;
}

export interface GeneratedEmail {
  subject: string;
  body: string;
}

const SYSTEM_PROMPT = `You are an expert email copywriter who crafts compelling, personalized emails.

Rules:
1. Generate a clear, engaging subject line
2. Write the email body with proper greeting and sign-off
3. Match the requested tone exactly
4. If recipient name/company is provided, personalize the email
5. Keep emails concise but impactful - typically 3-5 paragraphs
6. Use proper email etiquette
7. Never use generic placeholders like [Your Name] - leave them to be filled naturally

You MUST respond with valid JSON in this exact format:
{"subject": "Your subject line here", "body": "Your email body here"}

Do NOT include any text outside the JSON object.`;

export async function generateEmail(options: GenerateEmailOptions): Promise<GeneratedEmail> {
  let prompt = `Write an email with the following request: ${options.prompt}`;
  prompt += `\nTone: ${options.tone}`;
  if (options.recipientName) prompt += `\nRecipient name: ${options.recipientName}`;
  if (options.recipientCompany) prompt += `\nRecipient company: ${options.recipientCompany}`;
  if (options.context) prompt += `\nContext from previous conversation: ${options.context}`;

  const result = await generateCompletion({
    prompt,
    systemPrompt: SYSTEM_PROMPT,
    provider: options.provider,
    apiKey: options.apiKey,
  });

  try {
    const cleaned = result.replace(/```json\n?|```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    // If JSON parsing fails, try to extract subject and body
    const lines = result.split('\n');
    return {
      subject: lines[0]?.replace(/^subject:\s*/i, '') || 'No Subject',
      body: lines.slice(1).join('\n').trim() || result,
    };
  }
}

export async function improveTone(
  email: string,
  targetTone: string,
  provider: AIProvider,
  apiKey: string
): Promise<GeneratedEmail> {
  const prompt = `Rewrite this email in a ${targetTone} tone. Keep the core message the same.\n\nOriginal email:\n${email}`;
  const result = await generateCompletion({
    prompt,
    systemPrompt: SYSTEM_PROMPT,
    provider,
    apiKey,
  });
  try {
    const cleaned = result.replace(/```json\n?|```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return { subject: '', body: result };
  }
}
