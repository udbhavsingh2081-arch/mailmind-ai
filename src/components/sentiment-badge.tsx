import React from 'react';

export interface SentimentBadgeProps {
  category?: 'interested' | 'neutral' | 'not_interested';
  className?: string;
}

export function SentimentBadge({ category, className = '' }: SentimentBadgeProps) {
  if (!category) return null;

  const styles = {
    interested: 'text-accent-green bg-accent-green/10 border-accent-green/20 shadow-[0_0_10px_rgba(var(--accent-green),0.1)]',
    neutral: 'text-accent-amber bg-accent-amber/10 border-accent-amber/20 shadow-[0_0_10px_rgba(var(--accent-amber),0.1)]',
    not_interested: 'text-accent-rose bg-accent-rose/10 border-accent-rose/20 shadow-[0_0_10px_rgba(var(--accent-rose),0.1)]',
  };
  
  const dots = {
    interested: 'bg-accent-green shadow-[0_0_5px_rgba(var(--accent-green),0.5)]',
    neutral: 'bg-accent-amber shadow-[0_0_5px_rgba(var(--accent-amber),0.5)]',
    not_interested: 'bg-accent-rose shadow-[0_0_5px_rgba(var(--accent-rose),0.5)]',
  };

  const labels = {
    interested: 'Interested',
    neutral: 'Neutral',
    not_interested: 'Not Interested',
  };

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] uppercase tracking-wider font-bold transition-all ${styles[category]} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dots[category]}`} />
      {labels[category]}
    </div>
  );
}
