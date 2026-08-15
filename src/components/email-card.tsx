'use client';

import React from 'react';
import { SentimentBadge } from './sentiment-badge';

// Fallback functions in case they aren't in @/lib/utils yet
const getInitials = (name: string) => name ? name.substring(0, 2).toUpperCase() : '??';
const getAvatarColor = (name: string) => {
  const colors = ['bg-accent-blue/20 text-accent-blue', 'bg-accent-cyan/20 text-accent-cyan', 'bg-accent-green/20 text-accent-green', 'bg-accent-amber/20 text-accent-amber', 'bg-primary/20 text-primary'];
  if (!name) return colors[0];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
};

export interface EmailCardProps {
  id: string;
  from: string;
  fromName: string;
  subject: string;
  snippet: string;
  date: string;
  isRead: boolean;
  sentiment?: 'interested' | 'neutral' | 'not_interested';
  onClick?: () => void;
  isSelected?: boolean;
}

export function EmailCard({
  id, from, fromName, subject, snippet, date, isRead, sentiment, onClick, isSelected
}: EmailCardProps) {
  
  const formattedDate = (() => {
    try {
      const d = new Date(date);
      // If today, show time, else show short date
      const isToday = new Date().toDateString() === d.toDateString();
      if (isToday) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  })();
  
  const initials = getInitials(fromName);
  const color = getAvatarColor(fromName);

  return (
    <div 
      onClick={onClick}
      className={`group relative flex gap-4 p-4 cursor-pointer transition-all duration-200 border-l-4
        ${isSelected 
          ? 'bg-primary-subtle border-primary shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]' 
          : 'bg-background hover:bg-background-card-hover border-transparent'}
      `}
    >
      <div className="flex-shrink-0 mt-1">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-sm ${color}`}>
          {initials}
        </div>
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-baseline mb-1">
          <div className="flex items-center gap-2 overflow-hidden">
            <h4 className={`text-sm truncate ${!isRead ? 'font-bold text-foreground drop-shadow-sm' : 'font-medium text-foreground-muted'}`}>
              {fromName}
            </h4>
            {!isRead && <span className="w-2 h-2 rounded-full bg-primary pulse-dot flex-shrink-0 shadow-[0_0_8px_rgba(var(--primary),0.6)]" />}
          </div>
          <span className={`text-xs whitespace-nowrap ml-2 ${!isRead ? 'font-semibold text-primary' : 'text-foreground-subtle'}`}>
            {formattedDate}
          </span>
        </div>
        
        <h5 className={`text-sm truncate mb-1 pr-2 ${!isRead ? 'font-semibold text-foreground' : 'text-foreground-muted'}`}>
          {subject}
        </h5>
        
        <p className="text-xs text-foreground-subtle truncate pr-4 opacity-80">
          {snippet}
        </p>
        
        {sentiment && (
          <div className="mt-3">
            <SentimentBadge category={sentiment} />
          </div>
        )}
      </div>
    </div>
  );
}
