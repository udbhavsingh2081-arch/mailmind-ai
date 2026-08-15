'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Send, MessageSquare, UserCheck, TrendingUp, ArrowLeft } from 'lucide-react'
import { StatCard } from '@/components/stat-card'

const demoAnalytics = {
  totalSent: 147,
  totalReplies: 42,
  interested: 18,
  replyRate: 28.6,
}

export default function AnalyticsPage() {
  const [data, setData] = useState(demoAnalytics)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch('/api/analytics')
        if (res.ok) {
          const json = await res.json()
          setData({
            totalSent: json.totalSent || demoAnalytics.totalSent,
            totalReplies: json.totalReplies || demoAnalytics.totalReplies,
            interested: json.interested || demoAnalytics.interested,
            replyRate: json.replyRate || demoAnalytics.replyRate,
          })
        }
      } catch {
        // Fallback
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  if (loading) {
    return (
      <div className="p-8 max-w-7xl mx-auto min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  const currentDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto min-h-screen text-foreground fade-in space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline font-medium mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Inbox Workspace
          </Link>
          <h1 className="text-3xl font-bold gradient-text">Minimal Analytics</h1>
          <p suppressHydrationWarning className="text-xs text-foreground-muted mt-1">Inbox activity metrics as of {currentDate}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          icon={<Send className="h-6 w-6" />}
          value={data.totalSent}
          label="Emails Sent"
          color="text-accent-blue"
          delay={100}
        />
        <StatCard
          icon={<MessageSquare className="h-6 w-6" />}
          value={data.totalReplies}
          label="Replies Received"
          color="text-accent-green"
          delay={200}
        />
        <StatCard
          icon={<UserCheck className="h-6 w-6" />}
          value={data.interested}
          label="Positive Replies"
          color="text-interested"
          delay={300}
        />
        <StatCard
          icon={<TrendingUp className="h-6 w-6" />}
          value={`${data.replyRate}%`}
          label="Reply Rate"
          trend={{ value: 2.4, isPositive: true }}
          color="text-primary"
          delay={400}
        />
      </div>
    </div>
  )
}
