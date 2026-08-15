'use client'

import React, { useState } from 'react'
import {
  Sparkles,
  Send,
  Reply,
  Star,
  Trash2,
  Clock,
  Wand2,
  FileText,
  Check,
  AlertCircle,
  Bot,
  UserCheck,
} from 'lucide-react'
import { type GmailMessage, type AIToneAdjustment } from '@/types'
import { formatDate, formatDateTime, getAvatarColor, getInitials } from '@/lib/utils'

/** Strip HTML tags and decode common entities to get plain text */
function stripHtml(html: string): string {
  const text = html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
  return text
}

interface EmailReaderProps {
  email: GmailMessage | null;
  onSendReply: (replyText: string) => Promise<void>;
  onScheduleReply?: (replyText: string, sendAt: Date) => Promise<void>;
  onGenerateFollowUp?: (email: GmailMessage) => void;
  onToggleStar?: (emailId: string) => void;
  onDelete?: (emailId: string) => void;
}

export function EmailClientReader({
  email,
  onSendReply,
  onScheduleReply,
  onGenerateFollowUp,
  onToggleStar,
  onDelete,
}: EmailReaderProps) {
  const [summary, setSummary] = useState<string[] | null>(null)
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [isDraftingReply, setIsDraftingReply] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [activeTone, setActiveTone] = useState<AIToneAdjustment | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  if (!email) {
    return (
      <div className="flex-1 h-full bg-background flex flex-col items-center justify-center text-foreground-subtle space-y-3 p-8">
        <div className="w-16 h-16 rounded-2xl bg-background-card border border-border flex items-center justify-center text-foreground-subtle shadow-inner">
          <FileText className="w-8 h-8" />
        </div>
        <p className="text-sm font-medium">Select an email from the list to read and take AI actions</p>
      </div>
    )
  }

  const handleSummarize = async () => {
    setIsSummarizing(true)
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailContent: stripHtml(email.body), subject: email.subject }),
      })
      const data = await res.json()
      if (data.summary) {
        setSummary(data.summary)
      }
    } catch {
      setSummary([
        `Key Topic: ${email.subject}`,
        'Sender requested follow-up / reply.',
        'Review content below to take quick AI actions.'
      ])
    } finally {
      setIsSummarizing(false)
    }
  }

  const handleDraftReply = async (tone?: AIToneAdjustment) => {
    setIsDraftingReply(true)
    if (tone) setActiveTone(tone)
    try {
      const res = await fetch('/api/ai/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incomingEmail: {
            from: email.from,
            subject: email.subject,
            body: email.body,
          },
          tone: tone || 'professional',
        }),
      })
      const data = await res.json()
      if (data.body) {
        setReplyText(data.body)
      }
    } catch {
      setReplyText(`Hi ${email.fromName || 'there'},\n\nThank you for reaching out regarding "${email.subject}". I have received your email and will follow up shortly.\n\nBest regards`)
    } finally {
      setIsDraftingReply(false)
    }
  }

  const handleSend = async () => {
    if (!replyText.trim()) return
    setIsSending(true)
    try {
      await onSendReply(replyText)
      setStatusMsg('Reply sent successfully!')
      setReplyText('')
      setTimeout(() => setStatusMsg(null), 3000)
    } catch {
      setStatusMsg('Failed to send reply')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="flex-1 h-full bg-background flex flex-col overflow-hidden">
      {/* Header Toolbar */}
      <div className="p-4 border-b border-border flex items-center justify-between gap-4 bg-background-secondary/30">
        <h2 className="text-lg font-bold text-foreground truncate">{email.subject}</h2>

        <div className="flex items-center gap-2 shrink-0">
          {onToggleStar && (
            <button
              onClick={() => onToggleStar(email.id)}
              className="p-2 hover:bg-background-card-hover rounded-xl text-foreground-subtle hover:text-accent-amber transition-colors"
              title="Star email"
            >
              <Star className={`w-4 h-4 ${email.isStarred ? 'text-accent-amber fill-accent-amber' : ''}`} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(email.id)}
              className="p-2 hover:bg-background-card-hover rounded-xl text-foreground-subtle hover:text-accent-rose transition-colors"
              title="Delete email"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Reader Scroll Container */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Email Header Metadata */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md"
              style={{ backgroundColor: getAvatarColor(email.fromName || email.from) }}
            >
              {getInitials(email.fromName || email.from)}
            </div>
            <div>
              <p className="font-semibold text-sm text-foreground">{email.fromName || email.from}</p>
              <p className="text-xs text-foreground-subtle">To: {email.to || 'me'}</p>
            </div>
          </div>
          <span suppressHydrationWarning className="text-xs text-foreground-subtle font-medium">{formatDateTime(email.date)}</span>
        </div>

        {/* AI Action Quick Bar */}
        <div className="glass-card p-4 rounded-2xl border border-primary/20 bg-primary-subtle/20 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-primary">
              <Sparkles className="w-4 h-4" />
              <span>AI Native Actions</span>
            </div>

            {/* Summarize button */}
            <button
              onClick={handleSummarize}
              disabled={isSummarizing}
              className="px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>{isSummarizing ? 'Summarizing...' : 'Summarize Email'}</span>
            </button>
          </div>

          {/* AI Summary Box */}
          {summary && (
            <div className="p-3 bg-background-card rounded-xl border border-border text-xs space-y-1.5 fade-in">
              <p className="font-semibold text-accent-cyan flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5" /> AI Summary Highlights:
              </p>
              <ul className="list-disc list-inside space-y-1 text-foreground-muted">
                {summary.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {/* AI Reply Generators */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => handleDraftReply('professional')}
              className="px-3 py-1.5 rounded-lg bg-background-card border border-border hover:border-primary/50 text-xs font-medium text-foreground-muted hover:text-foreground flex items-center gap-1.5 transition-all"
            >
              <Reply className="w-3.5 h-3.5 text-primary" /> Auto-Draft Reply
            </button>

            <button
              onClick={() => handleDraftReply('friendly')}
              className="px-3 py-1.5 rounded-lg bg-background-card border border-border hover:border-accent-green/50 text-xs font-medium text-foreground-muted hover:text-foreground transition-all"
            >
              😊 Friendly
            </button>

            <button
              onClick={() => handleDraftReply('shorter')}
              className="px-3 py-1.5 rounded-lg bg-background-card border border-border hover:border-accent-amber/50 text-xs font-medium text-foreground-muted hover:text-foreground transition-all"
            >
              ⚡ Shorter
            </button>

            <button
              onClick={() => handleDraftReply('longer')}
              className="px-3 py-1.5 rounded-lg bg-background-card border border-border hover:border-accent-cyan/50 text-xs font-medium text-foreground-muted hover:text-foreground transition-all"
            >
              📝 Detailed
            </button>

            {onGenerateFollowUp && (
              <button
                onClick={() => onGenerateFollowUp(email)}
                className="px-3 py-1.5 rounded-lg bg-accent-amber/10 border border-accent-amber/30 text-accent-amber text-xs font-medium hover:bg-accent-amber/20 flex items-center gap-1.5 transition-all"
              >
                <Clock className="w-3.5 h-3.5" /> Follow-Up Agent
              </button>
            )}
          </div>
        </div>

        {/* Email Body Content */}
        <div
          className="prose max-w-none text-sm text-foreground leading-relaxed font-sans bg-background-card/30 p-5 rounded-2xl border border-border/50 [&_a]:text-primary [&_a]:underline [&_img]:max-w-full [&_img]:rounded-lg [&_table]:text-xs"
          dangerouslySetInnerHTML={{ __html: email.body }}
        />

        {/* Reply Composer Box */}
        <div className="pt-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-foreground-muted font-medium">
            <span>Draft Reply to {email.fromName || email.from}</span>
            {isDraftingReply && <span className="text-primary animate-pulse">AI is drafting reply...</span>}
          </div>

          <textarea
            rows={4}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Type your reply or click 'Auto-Draft Reply' above..."
            className="w-full bg-background-card border border-border rounded-2xl p-4 text-sm text-foreground placeholder:text-foreground-subtle focus:outline-none focus:border-primary/50 transition-colors resize-none"
          />

          {statusMsg && (
            <p className={`text-xs font-semibold ${statusMsg.includes('success') ? 'text-accent-green' : 'text-accent-rose'}`}>
              {statusMsg}
            </p>
          )}

          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <button
                onClick={handleSend}
                disabled={isSending || !replyText.trim()}
                className="glow-button bg-primary hover:bg-primary-hover text-white text-xs font-semibold py-2.5 px-5 rounded-xl flex items-center gap-2 transition-all disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSending ? 'Sending...' : 'Send Reply'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
