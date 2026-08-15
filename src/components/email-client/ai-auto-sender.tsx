'use client'

import React, { useState } from 'react'
import {
  Sparkles,
  Send,
  Plus,
  X,
  Wand2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail,
  Users,
  FileText,
  Trash2,
  Copy,
  Edit3,
  Rocket,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { type EmailTone } from '@/types'

interface AIAutoSenderProps {
  isOpen: boolean
  onClose: () => void
  onSend: (data: { to: string; subject: string; body: string }) => Promise<void>
}

interface DraftedEmail {
  id: string
  to: string
  subject: string
  body: string
  status: 'drafted' | 'sending' | 'sent' | 'failed'
}

export function AIAutoSender({ isOpen, onClose, onSend }: AIAutoSenderProps) {
  // Step state
  const [step, setStep] = useState<'recipients' | 'compose' | 'review'>('recipients')

  // Recipients
  const [recipients, setRecipients] = useState<string[]>([])
  const [emailInput, setEmailInput] = useState('')

  // AI prompt
  const [prompt, setPrompt] = useState('')
  const [tone, setTone] = useState<EmailTone>('professional')
  const [isGenerating, setIsGenerating] = useState(false)

  // Drafted emails
  const [draftedEmails, setDraftedEmails] = useState<DraftedEmail[]>([])
  const [expandedDraft, setExpandedDraft] = useState<string | null>(null)
  const [isSendingAll, setIsSendingAll] = useState(false)
  const [sendProgress, setSendProgress] = useState({ sent: 0, total: 0 })

  if (!isOpen) return null

  const addRecipient = () => {
    const email = emailInput.trim().toLowerCase()
    if (!email || !email.includes('@') || recipients.includes(email)) return
    setRecipients(prev => [...prev, email])
    setEmailInput('')
  }

  const removeRecipient = (email: string) => {
    setRecipients(prev => prev.filter(r => r !== email))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addRecipient()
    }
  }

  const handleGenerateDrafts = async () => {
    if (!prompt.trim() || recipients.length === 0) return
    setIsGenerating(true)
    setDraftedEmails([])

    const drafts: DraftedEmail[] = []

    for (const recipientEmail of recipients) {
      const recipientName = recipientEmail.split('@')[0].replace(/[._]/g, ' ')
      try {
        const res = await fetch('/api/ai/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: `${prompt}\n\nRecipient: ${recipientName} (${recipientEmail})`,
            tone,
            recipientName,
          }),
        })
        const data = await res.json()
        drafts.push({
          id: `draft-${Date.now()}-${recipientEmail}`,
          to: recipientEmail,
          subject: data.subject || `Regarding: ${prompt.slice(0, 40)}`,
          body: data.body || `Hi ${recipientName},\n\n${prompt}\n\nBest regards`,
          status: 'drafted',
        })
      } catch {
        drafts.push({
          id: `draft-${Date.now()}-${recipientEmail}`,
          to: recipientEmail,
          subject: `Regarding: ${prompt.slice(0, 40)}`,
          body: `Hi ${recipientName},\n\n${prompt}\n\nBest regards`,
          status: 'drafted',
        })
      }
      // Update drafts progressively
      setDraftedEmails([...drafts])
    }

    setIsGenerating(false)
    setStep('review')
  }

  const handleSendOne = async (draft: DraftedEmail) => {
    setDraftedEmails(prev =>
      prev.map(d => d.id === draft.id ? { ...d, status: 'sending' } : d)
    )
    try {
      await onSend({ to: draft.to, subject: draft.subject, body: draft.body })
      setDraftedEmails(prev =>
        prev.map(d => d.id === draft.id ? { ...d, status: 'sent' } : d)
      )
    } catch {
      setDraftedEmails(prev =>
        prev.map(d => d.id === draft.id ? { ...d, status: 'failed' } : d)
      )
    }
  }

  const handleSendAll = async () => {
    const toSend = draftedEmails.filter(d => d.status === 'drafted')
    if (toSend.length === 0) return
    setIsSendingAll(true)
    setSendProgress({ sent: 0, total: toSend.length })

    for (let i = 0; i < toSend.length; i++) {
      await handleSendOne(toSend[i])
      setSendProgress({ sent: i + 1, total: toSend.length })
      // Small delay between sends to avoid rate limiting
      await new Promise(r => setTimeout(r, 500))
    }

    setIsSendingAll(false)
  }

  const updateDraft = (id: string, field: 'subject' | 'body', value: string) => {
    setDraftedEmails(prev =>
      prev.map(d => d.id === id ? { ...d, [field]: value } : d)
    )
  }

  const removeDraft = (id: string) => {
    setDraftedEmails(prev => prev.filter(d => d.id !== id))
  }

  const sentCount = draftedEmails.filter(d => d.status === 'sent').length
  const draftedCount = draftedEmails.filter(d => d.status === 'drafted').length

  const handleReset = () => {
    setStep('recipients')
    setRecipients([])
    setPrompt('')
    setDraftedEmails([])
    setExpandedDraft(null)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 fade-in">
      <div className="w-full max-w-2xl max-h-[85vh] bg-background-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden">

        {/* Header */}
        <div className="px-5 py-4 bg-background-secondary border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent-green flex items-center justify-center text-white shadow-md">
              <Rocket className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-foreground">AI Auto Email Agent</h2>
              <p className="text-[11px] text-foreground-subtle">Draft & send AI-powered emails to multiple recipients</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-background-card-hover rounded-xl text-foreground-subtle hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="px-5 py-3 bg-background-secondary/50 border-b border-border/50">
          <div className="flex items-center gap-2">
            {[
              { key: 'recipients', label: 'Add Recipients', icon: Users, num: 1 },
              { key: 'compose', label: 'AI Compose', icon: Wand2, num: 2 },
              { key: 'review', label: 'Review & Send', icon: Send, num: 3 },
            ].map((s, idx) => (
              <React.Fragment key={s.key}>
                {idx > 0 && <div className={`flex-1 h-px ${step === s.key || (s.key === 'review' && step === 'review') || (s.key === 'compose' && step !== 'recipients') ? 'bg-primary' : 'bg-border'}`} />}
                <button
                  onClick={() => {
                    if (s.key === 'recipients') setStep('recipients')
                    else if (s.key === 'compose' && recipients.length > 0) setStep('compose')
                    else if (s.key === 'review' && draftedEmails.length > 0) setStep('review')
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                    step === s.key
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-foreground-subtle hover:text-foreground'
                  }`}
                >
                  <s.icon className="w-3.5 h-3.5" />
                  {s.label}
                </button>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">

          {/* STEP 1: Recipients */}
          {step === 'recipients' && (
            <div className="space-y-4 fade-in">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-primary" /> Add Email Addresses
                </label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    placeholder="Enter email address..."
                    value={emailInput}
                    onChange={e => setEmailInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="flex-1 bg-background border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-subtle focus:outline-none focus:border-primary transition-colors"
                  />
                  <button
                    onClick={addRecipient}
                    disabled={!emailInput.includes('@')}
                    className="px-4 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 disabled:opacity-40 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>

              {/* Recipient Tags */}
              {recipients.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-foreground-muted font-medium">{recipients.length} recipient{recipients.length > 1 ? 's' : ''} added</p>
                  <div className="flex flex-wrap gap-2">
                    {recipients.map(email => (
                      <span
                        key={email}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-subtle rounded-full text-xs font-medium text-foreground border border-primary/20"
                      >
                        <Mail className="w-3 h-3 text-primary" />
                        {email}
                        <button
                          onClick={() => removeRecipient(email)}
                          className="ml-0.5 p-0.5 hover:bg-accent-rose/20 rounded-full text-foreground-subtle hover:text-accent-rose transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Add Tip */}
              <div className="p-3 bg-background-secondary rounded-xl border border-border/50 text-[11px] text-foreground-subtle flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span><strong className="text-foreground">Tip:</strong> Add multiple recipients — the AI will personalize each email with the recipient's name automatically.</span>
              </div>
            </div>
          )}

          {/* STEP 2: Compose with AI */}
          {step === 'compose' && (
            <div className="space-y-4 fade-in">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-primary" /> What should the AI write about?
                </label>
                <textarea
                  rows={4}
                  placeholder="e.g. 'Write a follow-up email for my internship application at Google. Mention my React and Next.js skills.'"
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-foreground-subtle focus:outline-none focus:border-primary transition-colors resize-none"
                />
              </div>

              {/* Tone Selection */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground">Select Tone</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: 'professional' as EmailTone, label: '💼 Professional', desc: 'Formal & polished' },
                    { value: 'casual' as EmailTone, label: '😊 Casual', desc: 'Relaxed & friendly' },
                    { value: 'friendly' as EmailTone, label: '🤝 Friendly', desc: 'Warm & personable' },
                    { value: 'formal' as EmailTone, label: '🏛️ Formal', desc: 'Very structured' },
                  ].map(t => (
                    <button
                      key={t.value}
                      onClick={() => setTone(t.value)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                        tone === t.value
                          ? 'bg-primary text-white border-primary shadow-sm'
                          : 'bg-background-card border-border text-foreground-muted hover:border-primary/40 hover:text-foreground'
                      }`}
                    >
                      <span className="block">{t.label}</span>
                      <span className="block text-[10px] opacity-70 mt-0.5">{t.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Recipients summary */}
              <div className="p-3 bg-primary-subtle/30 rounded-xl border border-primary/20 text-xs text-foreground-muted flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                <span>Will generate <strong className="text-foreground">{recipients.length} personalized email{recipients.length > 1 ? 's' : ''}</strong> for: {recipients.slice(0, 3).join(', ')}{recipients.length > 3 ? ` +${recipients.length - 3} more` : ''}</span>
              </div>
            </div>
          )}

          {/* STEP 3: Review & Send */}
          {step === 'review' && (
            <div className="space-y-3 fade-in">
              {/* Summary Bar */}
              <div className="flex items-center justify-between p-3 bg-background-secondary rounded-xl border border-border/50">
                <div className="flex items-center gap-4 text-xs">
                  <span className="font-semibold text-foreground">{draftedEmails.length} Emails</span>
                  {sentCount > 0 && (
                    <span className="flex items-center gap-1 text-accent-green font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {sentCount} Sent
                    </span>
                  )}
                  {draftedCount > 0 && (
                    <span className="flex items-center gap-1 text-primary font-medium">
                      <FileText className="w-3.5 h-3.5" /> {draftedCount} Ready
                    </span>
                  )}
                </div>
              </div>

              {/* Draft Cards */}
              {draftedEmails.map(draft => {
                const isExpanded = expandedDraft === draft.id
                return (
                  <div
                    key={draft.id}
                    className={`rounded-xl border transition-all ${
                      draft.status === 'sent'
                        ? 'bg-accent-green/5 border-accent-green/30'
                        : draft.status === 'failed'
                        ? 'bg-accent-rose/5 border-accent-rose/30'
                        : draft.status === 'sending'
                        ? 'bg-primary-subtle border-primary/30'
                        : 'bg-background-card border-border hover:border-primary/30'
                    }`}
                  >
                    {/* Draft Header */}
                    <div
                      className="flex items-center justify-between p-3 cursor-pointer"
                      onClick={() => setExpandedDraft(isExpanded ? null : draft.id)}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {draft.status === 'sent' && <CheckCircle2 className="w-4 h-4 text-accent-green shrink-0" />}
                        {draft.status === 'sending' && <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />}
                        {draft.status === 'failed' && <AlertCircle className="w-4 h-4 text-accent-rose shrink-0" />}
                        {draft.status === 'drafted' && <Mail className="w-4 h-4 text-primary shrink-0" />}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">{draft.to}</p>
                          <p className="text-[11px] text-foreground-subtle truncate">{draft.subject}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {draft.status === 'drafted' && (
                          <button
                            onClick={e => { e.stopPropagation(); handleSendOne(draft) }}
                            className="px-2.5 py-1 bg-primary hover:bg-primary-hover text-white text-[11px] font-semibold rounded-lg flex items-center gap-1 transition-all"
                          >
                            <Send className="w-3 h-3" /> Send
                          </button>
                        )}
                        {draft.status === 'sent' && (
                          <span className="text-[11px] text-accent-green font-semibold">Sent ✓</span>
                        )}
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-foreground-subtle" /> : <ChevronDown className="w-4 h-4 text-foreground-subtle" />}
                      </div>
                    </div>

                    {/* Expanded: Editable draft */}
                    {isExpanded && (
                      <div className="px-3 pb-3 space-y-2 border-t border-border/50 pt-2">
                        <input
                          type="text"
                          value={draft.subject}
                          onChange={e => updateDraft(draft.id, 'subject', e.target.value)}
                          disabled={draft.status !== 'drafted'}
                          className="w-full bg-background border border-border/50 rounded-lg px-3 py-1.5 text-xs text-foreground font-semibold focus:outline-none focus:border-primary disabled:opacity-60"
                          placeholder="Subject"
                        />
                        <textarea
                          rows={5}
                          value={draft.body}
                          onChange={e => updateDraft(draft.id, 'body', e.target.value)}
                          disabled={draft.status !== 'drafted'}
                          className="w-full bg-background border border-border/50 rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary resize-none disabled:opacity-60"
                        />
                        {draft.status === 'drafted' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => removeDraft(draft.id)}
                              className="px-2.5 py-1 text-accent-rose text-[11px] font-medium flex items-center gap-1 hover:bg-accent-rose/10 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3 h-3" /> Remove
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}

              {/* Generating indicator */}
              {isGenerating && (
                <div className="flex items-center justify-center gap-2 py-6 text-primary text-xs font-medium animate-pulse">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating personalized drafts... ({draftedEmails.length}/{recipients.length})
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3 bg-background-secondary border-t border-border flex items-center justify-between">
          <button
            onClick={handleReset}
            className="text-xs text-foreground-subtle hover:text-foreground font-medium transition-colors"
          >
            Start Over
          </button>

          <div className="flex items-center gap-2">
            {step === 'recipients' && (
              <button
                onClick={() => setStep('compose')}
                disabled={recipients.length === 0}
                className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 disabled:opacity-40 transition-all"
              >
                Next: AI Compose <Wand2 className="w-3.5 h-3.5" />
              </button>
            )}

            {step === 'compose' && (
              <button
                onClick={handleGenerateDrafts}
                disabled={isGenerating || !prompt.trim()}
                className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 disabled:opacity-40 transition-all"
              >
                {isGenerating ? (
                  <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Generating...</>
                ) : (
                  <><Sparkles className="w-3.5 h-3.5" /> Generate {recipients.length} Draft{recipients.length > 1 ? 's' : ''}</>
                )}
              </button>
            )}

            {step === 'review' && draftedCount > 0 && (
              <button
                onClick={handleSendAll}
                disabled={isSendingAll || draftedCount === 0}
                className="px-4 py-2 bg-accent-green hover:bg-accent-green/90 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 disabled:opacity-40 transition-all"
              >
                {isSendingAll ? (
                  <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Sending {sendProgress.sent}/{sendProgress.total}...</>
                ) : (
                  <><Rocket className="w-3.5 h-3.5" /> Send All ({draftedCount})</>
                )}
              </button>
            )}

            {step === 'review' && draftedCount === 0 && sentCount > 0 && (
              <div className="flex items-center gap-2 text-xs text-accent-green font-semibold">
                <CheckCircle2 className="w-4 h-4" /> All emails sent successfully!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
