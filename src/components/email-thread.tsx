'use client';

import React from 'react';
import { Bot } from 'lucide-react';

export interface EmailThreadProps {
  messages: Array<{
    id: string;
    from: string;
    fromName: string;
    body: string;
    date: string;
    isRead: boolean;
  }>;
  onDraftReply?: (emailId: string) => void;
}

const getInitials = (name: string) => name ? name.substring(0, 2).toUpperCase() : '??';

export function EmailThread({ messages, onDraftReply }: EmailThreadProps) {
  if (!messages || messages.length === 0) return null;

  const latestMessageId = messages[messages.length - 1].id;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6">
        {messages.map((msg, index) => {
          const formattedDate = new Date(msg.date).toLocaleString([], { 
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
          });
          const isMe = msg.from === 'me';
          
          return (
            <div key={msg.id} className={`flex gap-4 ${isMe ? 'flex-row-reverse' : 'flex-row'} fade-in`} style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="flex-shrink-0 mt-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm
                  ${isMe ? 'bg-primary/20 text-primary' : 'bg-background-card border border-border text-foreground-muted'}`}>
                  {isMe ? 'ME' : getInitials(msg.fromName)}
                </div>
              </div>
              
              <div className={`flex flex-col max-w-[85%] ${isMe ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-2 mb-1 px-1">
                  <span className="text-xs font-semibold text-foreground-muted">{isMe ? 'You' : msg.fromName}</span>
                  <span className="text-[10px] text-foreground-subtle">{formattedDate}</span>
                </div>
                
                <div className={`p-4 rounded-2xl shadow-sm text-sm whitespace-pre-wrap leading-relaxed
                  ${isMe 
                    ? 'bg-primary/10 border border-primary/20 text-foreground rounded-tr-sm' 
                    : 'bg-background-card border border-border text-foreground rounded-tl-sm'}`}>
                  {msg.body}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {onDraftReply && (
        <div className="flex justify-center mt-8 pt-4 border-t border-border/50">
          <button 
            onClick={() => onDraftReply(latestMessageId)}
            className="flex items-center gap-2 bg-accent-cyan/10 hover:bg-accent-cyan/20 text-accent-cyan border border-accent-cyan/30 px-6 py-3 rounded-full text-sm font-bold shadow-[0_0_15px_rgba(var(--accent-cyan),0.15)] transition-all hover:scale-105"
          >
            <Bot size={18} />
            Draft AI Reply
          </button>
        </div>
      )}
    </div>
  );
}
