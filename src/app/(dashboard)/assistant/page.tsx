'use client'

import React, { useState, useEffect } from 'react'
import { Bot, Send, Sparkles, User, AlertCircle, FileText, CheckCircle } from 'lucide-react'
import { type ChatMessage } from '@/types'

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content:
        "Hello! I'm your MailMind AI Assistant, connected directly to your Gmail inbox. How can I help you today?\n\nYou can ask me to:\n- **Summarize urgent emails**\n- **Find conversations requiring follow-up**\n- **Draft replies for specific senders**\n- **Highlight internship/recruiter threads**",
      createdAt: new Date().toISOString(),
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [emailContext, setEmailContext] = useState<any[]>([])

  // Fetch inbox emails on mount so the AI assistant has context
  useEffect(() => {
    fetch('/api/gmail/messages?folder=inbox')
      .then(res => res.json())
      .then(data => {
        if (data.emails) setEmailContext(data.emails)
      })
      .catch(() => {})
  }, [])

  const samplePrompts = [
    'Show emails that need replies',
    'Summarize today\'s important emails',
    'Which emails are urgent?',
    'Draft follow-up for recruiters',
  ]

  const handleSend = async (queryText?: string) => {
    const query = queryText || input
    if (!query.trim() || isLoading) return

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      createdAt: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMsg])
    if (!queryText) setInput('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, emailContext }),
      })
      const data = await res.json()

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.reply || "I couldn't generate a response. Please try again.",
        createdAt: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, assistantMsg])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "Sorry, I couldn't connect to the AI service. The free model may be rate-limited — please try again in a moment.",
          createdAt: new Date().toISOString(),
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col max-w-4xl mx-auto p-4 md:p-6 fade-in">
      {/* Page Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-border">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent-cyan to-primary flex items-center justify-center shadow-lg shadow-accent-cyan/20">
          <Bot className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            AI Assistant <Sparkles className="w-4 h-4 text-accent-cyan" />
          </h1>
          <p className="text-xs text-foreground-muted">Connected to your Gmail context</p>
        </div>
      </div>

      {/* Chat Messages Feed */}
      <div className="flex-1 overflow-y-auto py-6 space-y-6">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3.5 ${
              msg.role === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-md ${
                msg.role === 'user'
                  ? 'bg-primary text-white'
                  : 'bg-background-card border border-border text-accent-cyan'
              }`}
            >
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-2xl rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-primary text-white font-medium shadow-md'
                  : 'glass-card border border-border bg-background-card text-foreground shadow-sm'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-3 text-accent-cyan text-xs font-medium pl-12 animate-pulse">
            <Bot className="w-4 h-4" /> Searching your inbox and reasoning...
          </div>
        )}
      </div>

      {/* Suggested Prompts */}
      <div className="flex flex-wrap gap-2 pb-3">
        {samplePrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(p)}
            className="px-3 py-1.5 rounded-xl bg-background-card/80 border border-border hover:border-accent-cyan/40 text-xs text-foreground-muted hover:text-foreground transition-all"
          >
            💡 {p}
          </button>
        ))}
      </div>

      {/* Chat Input Bar */}
      <div className="glass-card p-2 rounded-2xl border border-border bg-background-card flex items-center gap-2 shadow-xl">
        <input
          type="text"
          placeholder="Ask AI Assistant about your Gmail inbox..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          className="flex-1 bg-transparent px-4 py-2.5 text-sm text-foreground placeholder:text-foreground-subtle focus:outline-none"
        />

        <button
          onClick={() => handleSend()}
          disabled={isLoading || !input.trim()}
          className="glow-button bg-primary hover:bg-primary-hover text-white p-3 rounded-xl flex items-center justify-center disabled:opacity-50 transition-all"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
