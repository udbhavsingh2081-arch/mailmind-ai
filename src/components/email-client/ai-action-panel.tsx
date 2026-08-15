'use client'

import React, { useState } from 'react'
import {
  Bot,
  Sparkles,
  Play,
  Pause,
  CheckCircle2,
  Clock,
  Send,
  AlertTriangle,
  RefreshCw,
  Zap,
  ChevronRight,
} from 'lucide-react'
import { type GmailMessage } from '@/types'

interface AIAgentPanelProps {
  emails: GmailMessage[];
  onGenerateFollowUp: (email: GmailMessage) => void;
  onAutoDraftReply: (email: GmailMessage) => void;
}

export function AIAgentPanel({ emails, onGenerateFollowUp, onAutoDraftReply }: AIAgentPanelProps) {
  const [isAgentActive, setIsAgentActive] = useState(true)
  const [isScanning, setIsScanning] = useState(false)
  const [lastScanTime, setLastScanTime] = useState<string>('Just now')
  const [agentLogs, setAgentLogs] = useState<Array<{ id: string; title: string; time: string; type: 'success' | 'warning' | 'action' }>>([
    { id: '1', title: 'Scanned 5 threads: Identified 2 stale conversations requiring follow-up.', time: '2 mins ago', type: 'action' },
    { id: '2', title: 'Auto-drafted contextual reply for Sarah Chen (Re: Partnership).', time: '10 mins ago', type: 'success' },
    { id: '3', title: 'Classified 3 replies: 1 Interested, 1 Neutral, 1 Not Interested.', time: '1 hour ago', type: 'success' },
  ])

  const staleEmails = emails.filter((e) => {
    const ageInDays = (Date.now() - new Date(e.date).getTime()) / (1000 * 60 * 60 * 24)
    return ageInDays >= 2
  })

  const unreadEmails = emails.filter((e) => !e.isRead)

  const handleRunScan = () => {
    setIsScanning(true)
    setTimeout(() => {
      setIsScanning(false)
      setLastScanTime('Just now')
      const newLog = {
        id: Date.now().toString(),
        title: `AI Agent scan complete: ${unreadEmails.length} unread, ${staleEmails.length} stale thread(s) analyzed.`,
        time: 'Just now',
        type: 'success' as const,
      }
      setAgentLogs((prev) => [newLog, ...prev])
    }, 1200)
  }

  return (
    <div className="w-80 h-full bg-background-secondary border-l border-border flex flex-col shrink-0 select-none">
      {/* Agent Status Header */}
      <div className="p-4 border-b border-border space-y-3 bg-background-card/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent-cyan flex items-center justify-center text-white shadow-md shadow-primary/20">
              <Bot className="w-4 h-4 animate-bounce" style={{ animationDuration: '3s' }} />
            </div>
            <div>
              <h2 className="font-bold text-sm text-foreground flex items-center gap-1.5">
                AI Email Agent <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
              </h2>
              <p className="text-[10px] text-foreground-subtle">Autonomous Inbox Assistant</p>
            </div>
          </div>

          <button
            onClick={() => setIsAgentActive(!isAgentActive)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-all ${
              isAgentActive
                ? 'bg-accent-green/10 text-accent-green border border-accent-green/30'
                : 'bg-background-card text-foreground-subtle border border-border'
            }`}
          >
            {isAgentActive ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-accent-green pulse-dot" /> Active
              </>
            ) : (
              <>
                <Pause className="w-3 h-3" /> Paused
              </>
            )}
          </button>
        </div>

        {/* Scan Action */}
        <button
          onClick={handleRunScan}
          disabled={isScanning}
          className="w-full glow-button bg-background-card hover:bg-background-card-hover border border-primary/30 text-primary text-xs font-semibold py-2 px-3 rounded-xl flex items-center justify-center gap-2 transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
          <span>{isScanning ? 'Scanning Inbox...' : 'Run Agent Scan Now'}</span>
        </button>
      </div>

      {/* Main Agent Tasks Scroll */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Stale Thread Suggestions (Follow-Up Agent) */}
        {staleEmails.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-foreground">
              <span className="flex items-center gap-1.5 text-accent-amber">
                <AlertTriangle className="w-3.5 h-3.5" /> Stale Threads ({staleEmails.length})
              </span>
              <span className="text-[10px] text-foreground-subtle">No reply &gt; 2 days</span>
            </div>

            <div className="space-y-2">
              {staleEmails.map((email) => (
                <div key={email.id} className="p-3 bg-background-card rounded-xl border border-border space-y-2 hover:border-accent-amber/40 transition-colors">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground truncate">{email.fromName || email.from}</span>
                    <span className="text-[10px] text-foreground-subtle">2d ago</span>
                  </div>
                  <p className="text-xs text-foreground-muted truncate">{email.subject}</p>
                  <button
                    onClick={() => onGenerateFollowUp(email)}
                    className="w-full bg-accent-amber/10 hover:bg-accent-amber/20 text-accent-amber text-[11px] font-semibold py-1.5 px-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Clock className="w-3 h-3" /> Auto-Generate Follow-Up
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Unread & Action Needed */}
        {unreadEmails.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-foreground">
              <span className="flex items-center gap-1.5 text-primary">
                <Zap className="w-3.5 h-3.5" /> Unread Messages ({unreadEmails.length})
              </span>
            </div>

            <div className="space-y-2">
              {unreadEmails.slice(0, 3).map((email) => (
                <div key={email.id} className="p-3 bg-background-card rounded-xl border border-border space-y-2">
                  <p className="text-xs font-semibold text-foreground truncate">{email.fromName || email.from}</p>
                  <p className="text-[11px] text-foreground-subtle truncate">{email.subject}</p>
                  <button
                    onClick={() => onAutoDraftReply(email)}
                    className="w-full bg-primary/10 hover:bg-primary/20 text-primary text-[11px] font-semibold py-1.5 px-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Sparkles className="w-3 h-3" /> Draft AI Reply
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Agent Activity Log */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-foreground">
            <span>Agent Activity History</span>
            <span className="text-[10px] text-foreground-subtle">Last scan: {lastScanTime}</span>
          </div>

          <div className="space-y-2">
            {agentLogs.map((log) => (
              <div key={log.id} className="p-2.5 bg-background-card/50 rounded-xl border border-border/50 text-xs space-y-1">
                <div className="flex items-center justify-between text-[10px] text-foreground-subtle">
                  <span className="flex items-center gap-1 text-accent-green font-semibold">
                    <CheckCircle2 className="w-3 h-3" /> Executed
                  </span>
                  <span>{log.time}</span>
                </div>
                <p className="text-foreground-muted text-[11px] leading-snug">{log.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
