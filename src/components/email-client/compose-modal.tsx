'use client'

import React, { useState } from 'react'
import { X, Minus, Maximize2, Sparkles, Send, Clock, Wand2 } from 'lucide-react'
import { type EmailTone } from '@/types'

interface ComposeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (data: { to: string; subject: string; body: string }) => Promise<void>;
  onSchedule?: (data: { to: string; subject: string; body: string; scheduledAt: Date }) => Promise<void>;
}

export function ComposeModal({ isOpen, onClose, onSend, onSchedule }: ComposeModalProps) {
  const [to, setTo] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [prompt, setPrompt] = useState('')
  const [tone, setTone] = useState<EmailTone>('professional')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [showPromptBar, setShowPromptBar] = useState(false)
  const [showScheduler, setShowScheduler] = useState(false)
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('09:00')

  if (!isOpen) return null

  const handleGenerateAI = async () => {
    if (!prompt.trim()) return
    setIsGenerating(true)
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, tone }),
      })
      const data = await res.json()
      if (data.subject) setSubject(data.subject)
      if (data.body) setBody(data.body)
      setShowPromptBar(false)
    } catch {
      setSubject(`Follow-up: ${prompt.slice(0, 30)}...`)
      setBody(`Hi there,\n\nI am writing to follow up regarding ${prompt}.\n\nPlease let me know your availability for a quick sync.\n\nBest regards`)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSendNow = async () => {
    if (!to || !subject || !body) return
    setIsSending(true)
    try {
      await onSend({ to, subject, body })
      onClose()
    } finally {
      setIsSending(false)
    }
  }

  const handleScheduleSend = async () => {
    if (!to || !subject || !body || !scheduledDate) return
    setIsSending(true)
    try {
      const date = new Date(`${scheduledDate}T${scheduledTime}`)
      if (onSchedule) {
        await onSchedule({ to, subject, body, scheduledAt: date })
      }
      onClose()
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="fixed bottom-0 right-6 z-50 w-full max-w-lg glass-card rounded-t-2xl border border-border shadow-2xl overflow-hidden bg-background-card fade-in">
      {/* Compose Header Bar */}
      <div className="px-4 py-3 bg-background-secondary border-b border-border flex items-center justify-between">
        <span className="text-xs font-bold text-foreground flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-primary" /> New Message
        </span>
        <div className="flex items-center gap-1.5 text-foreground-subtle">
          <button onClick={() => setShowPromptBar(!showPromptBar)} className="p-1 hover:text-primary transition-colors" title="Toggle AI Prompt Bar">
            <Wand2 className="w-3.5 h-3.5" />
          </button>
          <button onClick={onClose} className="p-1 hover:text-accent-rose transition-colors" title="Close">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* AI Assistant Generator Bar (Collapsible) */}
      {showPromptBar && (
        <div className="p-3 bg-primary-subtle/30 border-b border-primary/20 space-y-2 fade-in">
          <div className="flex items-center justify-between text-xs font-semibold text-primary">
            <span>AI Magic Composer</span>
            <div className="flex gap-1 text-[10px]">
              {(['professional', 'casual', 'friendly', 'formal'] as EmailTone[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  className={`px-2 py-0.5 rounded-full capitalize ${tone === t ? 'bg-primary text-white' : 'bg-background-card text-foreground-subtle'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. 'Write an internship follow-up email to recruiter'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="flex-1 bg-background-card border border-border rounded-xl px-3 py-1.5 text-xs text-foreground placeholder:text-foreground-subtle focus:outline-none focus:border-primary"
            />
            <button
              onClick={handleGenerateAI}
              disabled={isGenerating || !prompt.trim()}
              className="glow-button bg-primary text-white text-xs font-medium px-3 py-1.5 rounded-xl flex items-center gap-1 disabled:opacity-50"
            >
              <Sparkles className="w-3 h-3" />
              {isGenerating ? 'Generating...' : 'Draft'}
            </button>
          </div>
        </div>
      )}

      {/* Main Email Form Fields */}
      <div className="p-4 space-y-3">
        <input
          type="email"
          placeholder="To"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="w-full bg-transparent border-b border-border/50 pb-2 text-xs text-foreground placeholder:text-foreground-subtle focus:outline-none focus:border-primary"
        />

        <input
          type="text"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full bg-transparent border-b border-border/50 pb-2 text-xs font-semibold text-foreground placeholder:text-foreground-subtle focus:outline-none focus:border-primary"
        />

        <textarea
          rows={7}
          placeholder="Write your email body..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full bg-transparent text-xs text-foreground placeholder:text-foreground-subtle focus:outline-none resize-none"
        />
      </div>

      {/* Scheduler Row (Optional) */}
      {showScheduler && (
        <div className="px-4 py-2 bg-background-secondary/50 border-t border-border flex items-center gap-2 text-xs">
          <Clock className="w-3.5 h-3.5 text-accent-cyan" />
          <input
            type="date"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
            className="bg-background-card border border-border rounded-lg px-2 py-1 text-xs text-foreground"
          />
          <input
            type="time"
            value={scheduledTime}
            onChange={(e) => setScheduledTime(e.target.value)}
            className="bg-background-card border border-border rounded-lg px-2 py-1 text-xs text-foreground"
          />
          <button
            onClick={handleScheduleSend}
            disabled={!scheduledDate}
            className="px-3 py-1 bg-accent-cyan text-background font-semibold rounded-lg text-xs hover:bg-accent-cyan/80 disabled:opacity-50"
          >
            Confirm Schedule
          </button>
        </div>
      )}

      {/* Action Footer */}
      <div className="px-4 py-3 bg-background-secondary border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={handleSendNow}
            disabled={isSending || !to || !subject || !body}
            className="glow-button bg-primary hover:bg-primary-hover text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            {isSending ? 'Sending...' : 'Send'}
          </button>

          <button
            onClick={() => setShowScheduler(!showScheduler)}
            className="p-2 hover:bg-background-card-hover text-foreground-subtle hover:text-accent-cyan rounded-xl transition-colors"
            title="Schedule Send"
          >
            <Clock className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={() => setShowPromptBar(!showPromptBar)}
          className="text-xs text-primary font-medium flex items-center gap-1 hover:underline"
        >
          <Sparkles className="w-3.5 h-3.5" /> AI Assist
        </button>
      </div>
    </div>
  )
}
