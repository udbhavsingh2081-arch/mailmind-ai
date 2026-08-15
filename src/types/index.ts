/** Email delivery status */
export type EmailStatus = 'draft' | 'scheduled' | 'sent' | 'failed';

/** Reply sentiment classification */
export type SentimentCategory = 'interested' | 'neutral' | 'not_interested';

/** Supported AI providers */
export type AIProvider = 'openai' | 'gemini';

/** Email writing tone */
export type EmailTone = 'professional' | 'casual' | 'friendly' | 'formal';

/** AI tone & length adjustment options */
export type AIToneAdjustment = 'professional' | 'friendly' | 'shorter' | 'longer';

/** Folder navigation types */
export type FolderType = 'inbox' | 'starred' | 'sent' | 'drafts' | 'scheduled' | 'trash' | 'assistant' | 'analytics' | 'settings';

/** Workflow step types */
export type WorkflowStepType = 'generate' | 'personalize' | 'schedule' | 'send' | 'wait' | 'check_reply' | 'follow_up';

/** Gmail message representation */
export interface GmailMessage {
  id: string;
  threadId: string;
  from: string;
  fromName: string;
  to: string;
  subject: string;
  snippet: string;
  body: string;
  date: string;
  labelIds: string[];
  isRead: boolean;
  isStarred?: boolean;
  isDraft?: boolean;
  isTrash?: boolean;
  folder?: string;
}

/** Email record in database */
export interface Email {
  id: string;
  userId: string;
  to: string;
  from: string;
  subject: string;
  body: string;
  status: EmailStatus;
  folder: string;
  isStarred: boolean;
  isDraft: boolean;
  isTrash: boolean;
  scheduledAt: string | null;
  sentAt: string | null;
  gmailMessageId: string | null;
  threadId: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Chat message in AI Assistant */
export interface ChatMessage {
  id: string;
  userId?: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

/** AI-generated draft */
export interface AIDraft {
  id: string;
  emailId: string;
  prompt: string;
  generatedContent: string;
  tone: EmailTone;
  createdAt: string;
}

/** Request to generate an email via AI */
export interface AIGenerateRequest {
  prompt: string;
  tone?: EmailTone;
  context?: string;
  recipientName?: string;
  recipientCompany?: string;
}

/** AI email generation response */
export interface AIGenerateResponse {
  subject: string;
  body: string;
}

/** Request to draft a reply */
export interface AIReplyRequest {
  emailId: string;
  threadId?: string;
  instructions?: string;
  tone?: EmailTone | AIToneAdjustment;
}

/** Analytics overview data */
export interface AnalyticsData {
  totalSent: number;
  totalReplies: number;
  interested: number;
  neutral: number;
  notInterested: number;
  conversionRate: number;
  replyRate: number;
  pendingScheduled: number;
}

/** Individual email analytics record */
export interface EmailAnalytics {
  id: string;
  emailId: string;
  category: SentimentCategory;
  replyReceived: boolean;
  repliedAt: string | null;
}

/** Workflow step configuration */
export interface WorkflowStep {
  id: string;
  type: WorkflowStepType;
  config: Record<string, unknown>;
  order: number;
}

/** Workflow definition */
export interface Workflow {
  id: string;
  userId: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** User settings */
export interface UserSettings {
  aiProvider: AIProvider;
  openaiApiKey: string;
  geminiApiKey: string;
  emailSignature: string;
  autoReply: boolean;
}

/** Demo mode data package */
export interface DemoData {
  emails: GmailMessage[];
  analytics: AnalyticsData;
  workflows: Workflow[];
}
