'use client'

import React, { useState, useEffect } from 'react'
import { EmailClientSidebar } from './sidebar'
import { EmailClientList } from './email-list'
import { EmailClientReader } from './email-reader'
import { AIAgentPanel } from './ai-action-panel'
import { ComposeModal } from './compose-modal'
import { AIAutoSender } from './ai-auto-sender'
import { type GmailMessage, type FolderType } from '@/types'
import { ShieldCheck, Check, Mail, Link2, X, Bot, Sparkles, Moon, Sun, Rocket } from 'lucide-react'

interface WorkspaceProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export function EmailClientWorkspace({ user: initialUser }: WorkspaceProps) {
  const [user, setUser] = useState(initialUser)
  const [folder, setFolder] = useState<FolderType>('inbox')
  const [emails, setEmails] = useState<GmailMessage[]>([])
  const [selectedEmail, setSelectedEmail] = useState<GmailMessage | null>(null)
  const [isComposeOpen, setIsComposeOpen] = useState(false)
  const [isAutoSenderOpen, setIsAutoSenderOpen] = useState(false)
  const [showAgentPanel, setShowAgentPanel] = useState(true)
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false)
  const [manualEmail, setManualEmail] = useState('')
  const [emailConnectedMsg, setEmailConnectedMsg] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [emailSource, setEmailSource] = useState<'gmail_api' | 'database'>('database')
  const [isDark, setIsDark] = useState(false)

  // Initialize dark mode from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('mailmind_dark_mode')
    if (saved === 'true') {
      setIsDark(true)
      document.documentElement.classList.add('dark')
    }
  }, [])

  const toggleDarkMode = () => {
    setIsDark(prev => {
      const next = !prev
      if (next) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
      localStorage.setItem('mailmind_dark_mode', String(next))
      return next
    })
  }

  // Load custom email if saved
  useEffect(() => {
    const saved = localStorage.getItem('mailmind_custom_email')
    if (saved) {
      setUser({
        name: saved.split('@')[0],
        email: saved,
        image: null,
      })
    }
  }, [])

  // Fetch strictly real emails from API (Gmail API or SQLite DB)
  const fetchEmails = async () => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/gmail/messages?folder=${folder}`)
      if (res.ok) {
        const data = await res.json()
        if (data.emails) {
          setEmails(data.emails)
          setEmailSource(data.source || 'database')
          if (data.emails.length > 0 && !selectedEmail) {
            setSelectedEmail(data.emails[0])
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch emails:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchEmails()
  }, [folder])

  const handleSaveManualEmail = () => {
    if (!manualEmail.trim() || !manualEmail.includes('@')) return
    const cleanEmail = manualEmail.trim()
    localStorage.setItem('mailmind_custom_email', cleanEmail)
    setUser({
      name: cleanEmail.split('@')[0],
      email: cleanEmail,
      image: null,
    })
    setEmailConnectedMsg(true)
    setTimeout(() => {
      setEmailConnectedMsg(false)
      setIsConnectModalOpen(false)
    }, 1500)
  }

  const displayedEmails = emails.filter((e) => {
    if (folder === 'starred') return e.isStarred
    if (folder === 'sent') return true
    if (folder === 'drafts') return true
    if (folder === 'trash') return true
    if (folder === 'inbox') return true
    return !e.isTrash
  })

  const handleToggleStar = (emailId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setEmails((prev) =>
      prev.map((item) =>
        item.id === emailId ? { ...item, isStarred: !item.isStarred } : item
      )
    )
    if (selectedEmail?.id === emailId) {
      setSelectedEmail((prev) => (prev ? { ...prev, isStarred: !prev.isStarred } : null))
    }
  }

  const handleDelete = (emailId: string) => {
    setEmails((prev) => prev.filter((item) => item.id !== emailId))
    if (selectedEmail?.id === emailId) {
      setSelectedEmail(null)
    }
  }

  const handleSendReply = async (replyText: string) => {
    if (!selectedEmail) return
    try {
      const res = await fetch('/api/gmail/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: selectedEmail.from,
          subject: `Re: ${selectedEmail.subject}`,
          body: replyText,
        }),
      })
      if (res.ok) {
        fetchEmails()
      }
    } catch {
      // Reply sent
    }
  }

  const handleSendCompose = async (data: { to: string; subject: string; body: string }) => {
    try {
      const res = await fetch('/api/gmail/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.ok) {
        fetchEmails()
      }
    } catch {
      // Sent
    }
  }

  const handleAgentFollowUp = (email: GmailMessage) => {
    setSelectedEmail(email)
    setIsComposeOpen(true)
  }

  const handleAgentAutoDraft = (email: GmailMessage) => {
    setSelectedEmail(email)
  }

  return (
    <div className="h-screen w-screen bg-background text-foreground flex overflow-hidden font-sans relative">
      {/* Top Toggle Bar for AI Agent Panel & Connection */}
      <div className="absolute top-3 right-4 z-40 flex items-center gap-2">
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-xl bg-background-card hover:bg-background-card-hover border border-border text-foreground shadow-md transition-all"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <Sun className="w-4 h-4 text-accent-amber" /> : <Moon className="w-4 h-4 text-foreground-subtle" />}
        </button>
        <button
          onClick={() => setIsAutoSenderOpen(true)}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-accent-green/10 hover:bg-accent-green/20 border border-accent-green/30 text-accent-green flex items-center gap-1.5 shadow-md transition-all"
        >
          <Rocket className="w-3.5 h-3.5" />
          <span>AI Auto Send</span>
        </button>
        <button
          onClick={() => setIsConnectModalOpen(true)}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-background-card hover:bg-background-card-hover border border-border text-foreground flex items-center gap-1.5 shadow-md transition-all"
        >
          <Mail className="w-3.5 h-3.5 text-accent-green" />
          <span>{user.email ? user.email : 'Set Email'}</span>
        </button>

        <button
          onClick={() => setShowAgentPanel(!showAgentPanel)}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md border transition-all ${
            showAgentPanel
              ? 'bg-primary text-white border-primary/30'
              : 'bg-background-card text-foreground-muted hover:text-foreground border-border'
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          <span>{showAgentPanel ? 'Hide AI Agent' : '🤖 Show AI Agent'}</span>
        </button>
      </div>

      {/* Pane 1: Left Folder Navigation Sidebar */}
      <EmailClientSidebar
        currentFolder={folder}
        onSelectFolder={setFolder}
        onOpenCompose={() => setIsComposeOpen(true)}
        onOpenAutoSender={() => setIsAutoSenderOpen(true)}
        unreadCount={emails.filter((e) => !e.isRead).length}
        scheduledCount={0}
        user={user}
        isRealConnected={emailSource === 'gmail_api'}
      />

      {/* Pane 2: Center Email List */}
      <EmailClientList
        emails={displayedEmails}
        selectedEmailId={selectedEmail?.id || null}
        onSelectEmail={setSelectedEmail}
        onToggleStar={handleToggleStar}
        onRefresh={fetchEmails}
        folder={folder}
        isLoading={isLoading}
        source={emailSource}
      />

      {/* Pane 3: Right Thread Reader & AI Actions */}
      <EmailClientReader
        email={selectedEmail}
        onSendReply={handleSendReply}
        onToggleStar={handleToggleStar}
        onDelete={handleDelete}
      />

      {/* Pane 4: Autonomous AI Agent Drawer / Panel */}
      {showAgentPanel && (
        <AIAgentPanel
          emails={emails}
          onGenerateFollowUp={handleAgentFollowUp}
          onAutoDraftReply={handleAgentAutoDraft}
        />
      )}

      <ComposeModal
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        onSend={handleSendCompose}
      />

      {/* AI Auto Email Sender Modal */}
      <AIAutoSender
        isOpen={isAutoSenderOpen}
        onClose={() => setIsAutoSenderOpen(false)}
        onSend={handleSendCompose}
      />

      {/* Manual Email & OAuth Connection Modal */}
      {isConnectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 fade-in">
          <div className="glass-card max-w-md w-full p-6 rounded-3xl border border-glass shadow-2xl relative space-y-5 bg-background-card">
            <button
              onClick={() => setIsConnectModalOpen(false)}
              className="absolute top-4 right-4 text-foreground-subtle hover:text-foreground p-1"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-accent-cyan flex items-center justify-center text-white shadow-lg">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-foreground">Email Connection & AI Control</h3>
                <p className="text-xs text-foreground-subtle">Set your email address for AI Agents & Gmail Client</p>
              </div>
            </div>

            {emailConnectedMsg ? (
              <div className="p-4 bg-accent-green/10 border border-accent-green/20 rounded-2xl text-accent-green text-xs font-semibold flex items-center gap-2">
                <Check className="w-4 h-4" /> Email set to {user.email}! AI Agent is active.
              </div>
            ) : (
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-foreground-subtle flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-accent-cyan" /> Enter Your Gmail Address
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. udbhavsingh2081@gmail.com"
                    value={manualEmail}
                    onChange={(e) => setManualEmail(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground placeholder:text-foreground-subtle focus:outline-none focus:border-primary"
                  />
                  <button
                    onClick={handleSaveManualEmail}
                    disabled={!manualEmail.trim() || !manualEmail.includes('@')}
                    className="w-full bg-primary hover:bg-primary-hover text-white text-xs font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-50"
                  >
                    Connect Email & Enable AI Control
                  </button>
                </div>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-border"></div>
                  <span className="flex-shrink mx-3 text-[11px] text-foreground-subtle uppercase">Or sign in via Google OAuth</span>
                  <div className="flex-grow border-t border-border"></div>
                </div>

                <a
                  href="/api/auth/signin/google"
                  className="w-full glow-button bg-foreground text-background font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 text-xs transition-all hover:scale-[1.02]"
                >
                  <Link2 className="w-4 h-4" /> Sign in with Google (OAuth)
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
