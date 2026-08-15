'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  PenSquare,
  Inbox,
  GitBranch,
  BarChart3,
  Settings,
  Mail,
  Sparkles,
  ChevronLeft,
  Menu,
  LogOut
} from 'lucide-react'
import { signOutAction } from '@/lib/actions'

interface SidebarNavProps {
  user: {
    name: string | null;
    email: string | null;
    image: string | null;
  };
}

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/compose', label: 'Compose', icon: PenSquare },
  { href: '/inbox', label: 'Inbox', icon: Inbox },
  { href: '/workflows', label: 'Workflows', icon: GitBranch },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function SidebarNav({ user }: SidebarNavProps) {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const initials = user.name
    ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : user.email?.substring(0, 2).toUpperCase() || 'U'

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Top Section */}
      <div className={`flex h-16 items-center px-4 transition-all duration-300 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        <div className={`flex items-center gap-3 overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-primary shrink-0">
            <Mail className="h-5 w-5 text-white" />
            <Sparkles className="absolute -right-1 -top-1 h-3 w-3 text-accent-amber" />
          </div>
          <span className="whitespace-nowrap font-bold text-lg text-foreground">
            MailMind <span className="text-primary">AI</span>
          </span>
        </div>
        
        {!isCollapsed && !isMobileOpen && (
          <button
            onClick={() => setIsCollapsed(true)}
            className="hidden md:flex h-8 w-8 items-center justify-center rounded-md hover:bg-background-card-hover text-foreground-muted"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        
        {isCollapsed && (
          <button
            onClick={() => setIsCollapsed(false)}
            className="hidden md:flex h-10 w-10 items-center justify-center rounded-md hover:bg-background-card-hover text-foreground-muted mx-auto"
          >
            <div className="relative flex h-7 w-7 items-center justify-center rounded-md bg-primary/20">
              <Mail className="h-4 w-4 text-primary" />
            </div>
          </button>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileOpen(false)}
              className={`
                group flex items-center rounded-lg px-3 py-2.5 transition-colors relative
                ${isActive 
                  ? 'bg-primary-subtle text-primary' 
                  : 'text-foreground-muted hover:bg-background-card-hover hover:text-foreground'}
                ${isCollapsed ? 'justify-center' : 'justify-start gap-3'}
              `}
              title={isCollapsed ? item.label : undefined}
            >
              {isActive && !isCollapsed && (
                <div className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r bg-primary" />
              )}
              <item.icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-primary' : ''}`} />
              <span className={`whitespace-nowrap font-medium transition-all duration-300 ${isCollapsed ? 'hidden w-0 opacity-0' : 'block w-auto opacity-100'}`}>
                {item.label}
              </span>
            </Link>
          )
        })}
      </nav>

      {/* Bottom Section */}
      <div className="border-t border-border p-4">
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-blue/20 text-sm font-semibold text-accent-blue">
            {initials}
          </div>
          <div className={`flex flex-col overflow-hidden transition-all duration-300 ${isCollapsed ? 'hidden w-0 opacity-0' : 'block w-auto opacity-100'}`}>
            <span className="truncate text-sm font-medium text-foreground">{user.name || 'User'}</span>
            <span className="truncate text-xs text-foreground-muted">{user.email}</span>
          </div>
        </div>
        
        <form action={signOutAction} className={`mt-4 ${isCollapsed ? 'flex justify-center' : ''}`}>
          <button
            type="submit"
            className={`
              flex w-full items-center rounded-lg px-3 py-2 text-foreground-muted hover:bg-not-interested/10 hover:text-not-interested transition-colors
              ${isCollapsed ? 'justify-center' : 'justify-start gap-3'}
            `}
            title={isCollapsed ? "Sign Out" : undefined}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span className={`whitespace-nowrap font-medium transition-all duration-300 ${isCollapsed ? 'hidden w-0 opacity-0' : 'block w-auto opacity-100'}`}>
              Sign Out
            </span>
          </button>
        </form>
      </div>
    </div>
  )

  if (!mounted) return null;

  return (
    <>
      {/* Mobile Toggle */}
      <div className="md:hidden fixed top-0 left-0 z-50 p-4">
        <button
          onClick={() => setIsMobileOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-background-secondary border border-border text-foreground hover:bg-background-card-hover shadow-sm"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-background-secondary shadow-lg transition-all duration-300 ease-in-out md:relative md:z-0
          ${isCollapsed ? 'w-[64px]' : 'w-[280px]'}
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {sidebarContent}
      </aside>
    </>
  )
}
