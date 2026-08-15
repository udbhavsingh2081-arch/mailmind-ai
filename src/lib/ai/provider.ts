import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

export type AIProvider = 'openai' | 'gemini' | 'openrouter';

export interface AICompletionOptions {
  prompt: string;
  systemPrompt: string;
  provider?: AIProvider;
  apiKey?: string;
  temperature?: number;
  maxTokens?: number;
}

export async function generateCompletion(options: AICompletionOptions): Promise<string> {
  const key =
    options.apiKey ||
    process.env.OPENROUTER_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    '';

  // Automatically detect OpenRouter key format (sk-or-v1-...)
  if (key.startsWith('sk-or-') || options.provider === 'openrouter') {
    return generateOpenRouter({ ...options, apiKey: key });
  }

  if (options.provider === 'openai' || key.startsWith('sk-')) {
    return generateOpenAI({ ...options, apiKey: key });
  }

  return generateGemini({ ...options, apiKey: key });
}

async function generateOpenRouter(options: AICompletionOptions): Promise<string> {
  const client = new OpenAI({
    apiKey: options.apiKey,
    baseURL: 'https://openrouter.ai/api/v1',
  });

  const requestedModel = process.env.OPENROUTER_MODEL || 'google/gemma-4-31b-it:free';

  // Helper to extract content from OpenRouter responses
  // Some free models put text in 'reasoning' instead of 'content'
  function extractContent(response: any): string {
    const choice = response.choices?.[0]?.message;
    if (!choice) return '';
    if (choice.content) return choice.content;
    if (choice.reasoning) return choice.reasoning;
    if (choice.reasoning_details?.[0]?.text) return choice.reasoning_details[0].text;
    return '';
  }

  try {
    const response = await client.chat.completions.create({
      model: requestedModel,
      messages: [
        { role: 'system', content: options.systemPrompt },
        { role: 'user', content: options.prompt },
      ],
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 1024,
    });

    const text = extractContent(response);
    if (text) return text;
    throw new Error('Empty response from primary model');
  } catch (err: any) {
    console.warn(`Model ${requestedModel} failed on OpenRouter, retrying with openrouter/free fallback:`, err?.message);

    // Small delay to avoid hitting rate limits again immediately
    await new Promise(resolve => setTimeout(resolve, 1000));

    const fallbackResponse = await client.chat.completions.create({
      model: 'openrouter/free',
      messages: [
        { role: 'system', content: options.systemPrompt },
        { role: 'user', content: options.prompt },
      ],
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 1024,
    });
    return extractContent(fallbackResponse) || 'I apologize, the AI service is temporarily unavailable. Please try again in a moment.';
  }
}

async function generateOpenAI(options: AICompletionOptions): Promise<string> {
  const client = new OpenAI({ apiKey: options.apiKey });
  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: options.systemPrompt },
      { role: 'user', content: options.prompt },
    ],
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens ?? 1024,
  });

  return response.choices[0]?.message?.content || '';
}

async function generateGemini(options: AICompletionOptions): Promise<string> {
  const genAI = new GoogleGenerativeAI(options.apiKey || '');
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: `${options.systemPrompt}\n\n${options.prompt}` }] }],
    generationConfig: {
      temperature: options.temperature ?? 0.7,
      maxOutputTokens: options.maxTokens ?? 1024,
    },
  });
  return result.response.text();
}
