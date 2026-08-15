'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Inbox,
  Star,
  Send,
  FileText,
  Clock,
  Trash2,
  Bot,
  BarChart2,
  Settings,
  PenSquare,
  Sparkles,
  Rocket,
} from 'lucide-react'
import { type FolderType } from '@/types'

interface SidebarProps {
  currentFolder: FolderType;
  onSelectFolder: (folder: FolderType) => void;
  onOpenCompose: () => void;
  onOpenAutoSender?: () => void;
  unreadCount?: number;
  scheduledCount?: number;
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
  isRealConnected?: boolean;
}

export function EmailClientSidebar({
  currentFolder,
  onSelectFolder,
  onOpenCompose,
  onOpenAutoSender,
  unreadCount = 3,
  scheduledCount = 2,
  user,
  isRealConnected = false,
}: SidebarProps) {
  const pathname = usePathname()

  const navItems: Array<{
    id: FolderType;
    label: string;
    icon: React.ElementType;
    count?: number;
    badgeColor?: string;
    isHighlight?: boolean;
    href?: string;
  }> = [
    { id: 'inbox', label: 'Inbox', icon: Inbox, count: unreadCount, badgeColor: 'bg-primary text-white' },
    { id: 'starred', label: 'Starred', icon: Star },
    { id: 'sent', label: 'Sent', icon: Send },
    { id: 'drafts', label: 'Drafts', icon: FileText, count: 1 },
    { id: 'scheduled', label: 'Scheduled', icon: Clock, count: scheduledCount },
    { id: 'trash', label: 'Trash', icon: Trash2 },
    { id: 'assistant', label: 'AI Assistant', icon: Bot, isHighlight: true, href: '/assistant' },
    { id: 'analytics', label: 'Analytics', icon: BarChart2, href: '/analytics' },
    { id: 'settings', label: 'Settings', icon: Settings, href: '/settings' },
  ]

  return (
    <aside className="w-64 h-full bg-background-secondary border-r border-border flex flex-col justify-between shrink-0 select-none">
      {/* Top Header & Compose Buttons */}
      <div className="p-4 space-y-3">
        {/* Brand */}
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent-blue flex items-center justify-center shadow-lg shadow-primary/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight gradient-text">MailMind AI</h1>
            <p className="text-[11px] text-foreground-subtle font-medium">Smart Gmail Client</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          {/* Compose Button */}
          <button
            onClick={onOpenCompose}
            className="w-full glow-button bg-primary hover:bg-primary-hover text-white font-medium py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] text-xs"
          >
            <PenSquare className="w-3.5 h-3.5" />
            <span>Compose</span>
          </button>

          {/* AI Auto Sender Button */}
          {onOpenAutoSender && (
            <button
              onClick={onOpenAutoSender}
              className="w-full glow-button bg-accent-green hover:bg-accent-green/90 text-white font-medium py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-accent-green/20 transition-all hover:scale-[1.02] active:scale-[0.98] text-xs"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>AI Auto Sender</span>
            </button>
          )}
        </div>
      </div>

      {/* Navigation Folder List */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = currentFolder === item.id || (item.href && pathname === item.href)

          const content = (
            <button
              key={item.id}
              onClick={() => onSelectFolder(item.id)}
              className={`
                w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                ${
                  isActive
                    ? 'bg-primary-subtle text-primary border border-primary/20 shadow-sm'
                    : item.isHighlight
                    ? 'bg-accent-cyan/10 text-accent-cyan hover:bg-accent-cyan/20 border border-accent-cyan/20'
                    : 'text-foreground-muted hover:bg-background-card-hover hover:text-foreground'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : item.isHighlight ? 'text-accent-cyan' : 'text-foreground-subtle'}`} />
                <span>{item.label}</span>
              </div>
              {item.count !== undefined && item.count > 0 && (
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${item.badgeColor || 'bg-background-card text-foreground-muted'}`}>
                  {item.count}
                </span>
              )}
            </button>
          )

          if (item.href) {
            return (
              <Link key={item.id} href={item.href} className="block">
                {content}
              </Link>
            )
          }

          return content
        })}
      </nav>

      {/* User Profile & Gmail Connect Status */}
      <div className="p-3 border-t border-border bg-background-card/50 space-y-2">
        <div className="flex items-center justify-between px-2 text-[11px] text-foreground-subtle">
          <span className="flex items-center gap-1.5 font-medium">
            <span className={`w-2 h-2 rounded-full ${isRealConnected ? 'bg-emerald-500 animate-pulse' : user.email && user.email !== 'demo@mailmind.ai' ? 'bg-amber-500' : 'bg-zinc-500'}`} />
            {isRealConnected ? 'Gmail Connected' : user.email && user.email !== 'demo@mailmind.ai' ? 'Demo (Simulated)' : 'Not Connected'}
          </span>
          <Link href="/login" className="text-primary hover:underline font-semibold">
            {isRealConnected ? 'Switch' : 'Connect'}
          </Link>
        </div>

        <div className="flex items-center gap-3 p-2 rounded-xl bg-background/50 border border-border/40">
          <div className="w-8 h-8 rounded-full bg-primary/20 text-primary border border-primary/30 flex items-center justify-center font-bold text-xs uppercase shrink-0">
            {user.name ? user.name[0] : 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-foreground truncate">{user.name || 'User'}</p>
            <p className="text-[11px] text-foreground-subtle truncate">{user.email || 'user@gmail.com'}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
