'use client'

import { useState, useEffect } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

interface StatCardProps {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  trend?: { value: number; isPositive: boolean };
  color?: string;
  delay?: number;
}

export function StatCard({ 
  icon, 
  value, 
  label, 
  trend, 
  color = "text-primary", 
  delay = 0 
}: StatCardProps) {
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true)
    }, delay)
    return () => clearTimeout(timer)
  }, [delay])

  return (
    <div 
      className={`
        glass-card p-6 rounded-2xl border border-border bg-background-card hover:bg-background-card-hover 
        transition-all duration-300 hover:scale-[1.02] hover:shadow-lg relative overflow-hidden group
        ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
      `}
      style={{ transitionDelay: `${mounted ? '0ms' : `${delay}ms`}` }}
    >
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity ${color.replace('text-', 'bg-')}`} />
      
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-foreground-muted mb-1">{label}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-foreground tracking-tight">
              {value}
            </h3>
            {trend && (
              <span className={`flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${trend.isPositive ? 'text-interested bg-interested/10' : 'text-not-interested bg-not-interested/10'}`}>
                {trend.isPositive ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : <ArrowDownRight className="h-3 w-3 mr-0.5" />}
                {trend.value}%
              </span>
            )}
          </div>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-opacity-10 ${color.replace('text-', 'bg-')}/10`}>
          <div className={color}>{icon}</div>
        </div>
      </div>
    </div>
  )
}
