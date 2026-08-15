'use client'

import React, { useState } from 'react'
import { Search, Star, RefreshCw, CheckSquare, Square, Filter, AlertCircle } from 'lucide-react'
import { type GmailMessage, type FolderType } from '@/types'
import { formatRelativeTime, getInitials, getAvatarColor } from '@/lib/utils'
import { SentimentBadge } from '@/components/sentiment-badge'

interface EmailListProps {
  emails: GmailMessage[];
  selectedEmailId: string | null;
  onSelectEmail: (email: GmailMessage) => void;
  onToggleStar: (emailId: string, e: React.MouseEvent) => void;
  onRefresh: () => void;
  folder: FolderType;
  isLoading?: boolean;
  source?: 'gmail_api' | 'database';
}

export function EmailClientList({
  emails,
  selectedEmailId,
  onSelectEmail,
  onToggleStar,
  onRefresh,
  folder,
  isLoading = false,
  source = 'database',
}: EmailListProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const filteredEmails = emails.filter((email) => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return (
      email.subject.toLowerCase().includes(q) ||
      email.fromName.toLowerCase().includes(q) ||
      email.snippet.toLowerCase().includes(q)
    )
  })

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredEmails.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(filteredEmails.map((e: any) => e.id)))
    }
  }

  const toggleSelectOne = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelectedIds(next)
  }

  return (
    <div className="w-80 lg:w-96 h-full bg-background border-r border-border flex flex-col shrink-0">
      {/* Top Search & Filter Bar */}
      <div className="p-3 border-b border-border space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-foreground-subtle" />
          <input
            type="text"
            placeholder="Search emails..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-background-card border border-border rounded-xl pl-9 pr-4 py-2 text-xs text-foreground placeholder:text-foreground-subtle focus:outline-none focus:border-primary/50 transition-colors"
          />
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between px-1 text-xs text-foreground-muted">
          <div className="flex items-center gap-2">
            <button onClick={toggleSelectAll} className="hover:text-foreground transition-colors">
              {selectedIds.size > 0 && selectedIds.size === filteredEmails.length ? (
                <CheckSquare className="w-4 h-4 text-primary" />
              ) : (
                <Square className="w-4 h-4 text-foreground-subtle" />
              )}
            </button>
            <span className="capitalize font-semibold text-foreground">{folder}</span>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={onRefresh} className="p-1 hover:text-foreground hover:bg-background-card-hover rounded-lg transition-colors" title="Refresh">
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-primary' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic Warning Alert for Unauthenticated Manual Emails */}
      {source === 'database' && (
        <div className="mx-3 my-2.5 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-500 text-[11px] space-y-1 leading-relaxed shrink-0">
          <div className="flex items-center gap-1.5 font-bold">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Simulated Demo Mode</span>
          </div>
          <p className="text-foreground-muted">
            Viewing simulated data. Real-time Gmail sync requires Google OAuth connection.
          </p>
          <a
            href="/login"
            className="inline-block text-primary hover:underline font-bold text-[10px] mt-0.5"
          >
            Connect Real Account →
          </a>
        </div>
      )}

      {/* Email List Feed */}
      <div className="flex-1 overflow-y-auto divide-y divide-border/40">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-16 bg-background-card/40 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredEmails.length === 0 ? (
          <div className="p-8 text-center text-foreground-subtle space-y-2">
            <p className="text-sm font-medium">No messages in {folder}</p>
            <p className="text-xs">Your inbox is clean & organized.</p>
          </div>
        ) : (
          filteredEmails.map((email) => {
            const isSelected = selectedEmailId === email.id
            const isChecked = selectedIds.has(email.id)
            const isUnread = !email.isRead

            return (
              <div
                key={email.id}
                onClick={() => onSelectEmail(email)}
                className={`
                  p-3.5 cursor-pointer transition-all duration-150 relative group border-l-2
                  ${
                    isSelected
                      ? 'bg-primary-subtle/40 border-l-primary'
                      : isUnread
                      ? 'bg-background-card/60 border-l-primary/60 hover:bg-background-card-hover'
                      : 'border-l-transparent hover:bg-background-card/40'
                  }
                `}
              >
                <div className="flex items-start gap-3">
                  {/* Select Checkbox / Avatar */}
                  <div className="relative pt-0.5" onClick={(e) => toggleSelectOne(email.id, e)}>
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-sm"
                      style={{ backgroundColor: getAvatarColor(email.fromName || email.from) }}
                    >
                      {getInitials(email.fromName || email.from)}
                    </div>
                  </div>

                  {/* Main Content */}
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-xs truncate ${isUnread ? 'font-bold text-foreground' : 'font-medium text-foreground-muted'}`}>
                        {email.fromName || email.from}
                      </span>
                      <span suppressHydrationWarning className="text-[10px] text-foreground-subtle shrink-0">
                        {formatRelativeTime(email.date)}
                      </span>
                    </div>

                    <p className={`text-xs truncate ${isUnread ? 'font-semibold text-foreground' : 'text-foreground-muted'}`}>
                      {email.subject}
                    </p>

                    <p className="text-[11px] text-foreground-subtle truncate">
                      {email.snippet}
                    </p>
                  </div>

                  {/* Star Action */}
                  <button
                    onClick={(e) => onToggleStar(email.id, e)}
                    className="p-1 hover:scale-110 transition-transform shrink-0"
                  >
                    <Star className={`w-3.5 h-3.5 ${email.isStarred ? 'text-accent-amber fill-accent-amber' : 'text-foreground-subtle opacity-40 group-hover:opacity-100'}`} />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
