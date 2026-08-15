'use client';

import React, { useState } from 'react';
import { Sparkles, Send, Clock } from 'lucide-react';

export default function ComposePage() {
  const [prompt, setPrompt] = useState('');
  const [tone, setTone] = useState('Professional');
  const [recipientName, setRecipientName] = useState('');
  const [recipientCompany, setRecipientCompany] = useState('');
  
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  
  const [showScheduler, setShowScheduler] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info', text: string } | null>(null);

  const tones = ['Professional', 'Casual', 'Friendly', 'Formal'];

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    setStatusMessage(null);
    
    try {
      const isDemo = typeof window !== 'undefined' && localStorage.getItem('mailmind_demo');
      
      if (isDemo) {
        // Mock generation
        await new Promise(resolve => setTimeout(resolve, 1500));
        setSubject("Following Up on Software Engineer Position");
        setBody("Dear Hiring Manager,\n\nI hope this email finds you well. I wanted to follow up on my application for the Software Engineer position that I submitted last week.\n\nI remain very enthusiastic about the opportunity to contribute to your team...");
      } else {
        const res = await fetch('/api/ai/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, tone, recipientName, recipientCompany })
        });
        if (res.ok) {
          const data = await res.json();
          setSubject(data.subject || '');
          setBody(data.body || '');
        } else {
          setStatusMessage({ type: 'error', text: 'Failed to generate email.' });
        }
      }
    } catch (e) {
      setStatusMessage({ type: 'error', text: 'An error occurred during generation.' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSend = async () => {
    if (!to || !subject || !body) return;
    setIsSending(true);
    setStatusMessage(null);
    
    try {
      const isDemo = typeof window !== 'undefined' && localStorage.getItem('mailmind_demo');
      
      if (isDemo) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        setStatusMessage({ type: 'success', text: 'Email sent successfully!' });
      } else {
        const res = await fetch('/api/gmail/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ to, subject, body })
        });
        if (res.ok) {
          setStatusMessage({ type: 'success', text: 'Email sent successfully!' });
        } else {
          setStatusMessage({ type: 'error', text: 'Failed to send email.' });
        }
      }
    } catch (e) {
      setStatusMessage({ type: 'error', text: 'An error occurred while sending.' });
    } finally {
      setIsSending(false);
    }
  };

  const handleSchedule = async () => {
    if (!to || !subject || !body || !scheduledDate || !scheduledTime) return;
    setIsScheduling(true);
    setStatusMessage(null);
    
    try {
      const scheduledAt = `${scheduledDate}T${scheduledTime}:00`;
      const isDemo = typeof window !== 'undefined' && localStorage.getItem('mailmind_demo');
      
      if (isDemo) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        setStatusMessage({ type: 'success', text: `Email scheduled for ${new Date(scheduledAt).toLocaleString()}` });
        setShowScheduler(false);
      } else {
        const res = await fetch('/api/emails/schedule', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ to, subject, body, scheduledAt })
        });
        if (res.ok) {
          setStatusMessage({ type: 'success', text: `Email scheduled successfully!` });
          setShowScheduler(false);
        } else {
          setStatusMessage({ type: 'error', text: 'Failed to schedule email.' });
        }
      }
    } catch (e) {
      setStatusMessage({ type: 'error', text: 'An error occurred while scheduling.' });
    } finally {
      setIsScheduling(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-full min-h-screen bg-background text-foreground gap-6 p-6">
      {/* LEFT: AI Prompt Panel */}
      <div className="flex-1 flex flex-col space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="text-primary w-8 h-8" />
          <h1 className="text-3xl font-bold gradient-text">Compose with AI</h1>
        </div>
        
        <div className="space-y-4 slide-up">
          <div>
            <label className="block text-sm font-medium text-foreground-muted mb-2">What do you want to say?</label>
            <textarea 
              className="w-full bg-background-card border border-border focus:border-primary rounded-xl p-4 text-foreground placeholder-foreground-subtle transition-all duration-200 resize-none"
              rows={5}
              placeholder="Describe the email you want to write... e.g., 'Write a follow-up email to a recruiter about the software engineer position'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground-muted mb-2">Tone</label>
            <div className="flex flex-wrap gap-2">
              {tones.map(t => (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    tone === t 
                    ? 'bg-primary text-primary-foreground shadow-[0_0_15px_rgba(var(--primary),0.5)]' 
                    : 'bg-background-card text-foreground-muted hover:bg-background-card-hover'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-background-card border border-border rounded-xl p-4 space-y-4">
            <h3 className="text-sm font-semibold text-foreground-muted uppercase tracking-wider">Personalize (Optional)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-foreground-subtle mb-1">Recipient Name</label>
                <input 
                  type="text" 
                  className="w-full bg-background border border-border focus:border-primary rounded-lg p-2 text-sm transition-colors"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="e.g. Jane Doe"
                />
              </div>
              <div>
                <label className="block text-xs text-foreground-subtle mb-1">Company</label>
                <input 
                  type="text" 
                  className="w-full bg-background border border-border focus:border-primary rounded-lg p-2 text-sm transition-colors"
                  value={recipientCompany}
                  onChange={(e) => setRecipientCompany(e.target.value)}
                  placeholder="e.g. Acme Corp"
                />
              </div>
            </div>
          </div>

          <button 
            onClick={handleGenerate}
            disabled={!prompt || isGenerating}
            className={`glow-button w-full py-4 rounded-xl flex items-center justify-center gap-2 text-lg font-bold transition-all ${
              isGenerating ? 'opacity-70 cursor-not-allowed' : 'hover:scale-[1.01]'
            }`}
          >
            {isGenerating ? (
              <>
                <span className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles size={20} />
                Generate Email
              </>
            )}
          </button>
        </div>
      </div>

      {/* RIGHT: Email Preview & Edit Panel */}
      <div className="flex-1 flex flex-col min-w-[50%] fade-in">
        <div className="glass-card flex-1 rounded-2xl border border-glass flex flex-col overflow-hidden shadow-2xl relative">
          
          {isGenerating && (
            <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex flex-col p-6 space-y-6">
              <div className="h-10 w-full bg-background-card/80 rounded-lg shimmer" />
              <div className="h-12 w-full bg-background-card/80 rounded-lg shimmer" />
              <div className="flex-1 w-full bg-background-card/80 rounded-lg shimmer" />
            </div>
          )}

          <div className="p-6 space-y-4 flex-1 flex flex-col">
            <div className="flex items-center gap-4 border-b border-border pb-4">
              <label className="text-sm font-medium text-foreground-muted w-16">To:</label>
              <input 
                type="email" 
                className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-foreground"
                placeholder="recipient@example.com"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-4 border-b border-border pb-4">
              <label className="text-sm font-medium text-foreground-muted w-16">Subject:</label>
              <input 
                type="text" 
                className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-foreground font-semibold"
                placeholder="Email Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <textarea
              className="flex-1 w-full bg-transparent border-none focus:outline-none focus:ring-0 text-foreground resize-none leading-relaxed mt-2"
              placeholder="Your email body will appear here..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          <div className="bg-background-card p-4 border-t border-border space-y-4">
            {statusMessage && (
              <div className={`p-3 rounded-lg text-sm flex items-center gap-2 ${
                statusMessage.type === 'success' ? 'bg-accent-green/20 text-accent-green border border-accent-green/30' :
                statusMessage.type === 'error' ? 'bg-accent-rose/20 text-accent-rose border border-accent-rose/30' :
                'bg-accent-blue/20 text-accent-blue border border-accent-blue/30'
              }`}>
                {statusMessage.text}
              </div>
            )}
            
            {showScheduler && (
              <div className="flex items-center gap-4 p-4 bg-background rounded-xl border border-border slide-up">
                <input 
                  type="date" 
                  className="bg-background-card border border-border rounded-lg p-2 text-sm focus:border-primary outline-none"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                />
                <input 
                  type="time" 
                  className="bg-background-card border border-border rounded-lg p-2 text-sm focus:border-primary outline-none"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                />
                <button 
                  onClick={handleSchedule}
                  disabled={!scheduledDate || !scheduledTime || isScheduling}
                  className="ml-auto bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {isScheduling ? 'Scheduling...' : 'Confirm'}
                </button>
              </div>
            )}

            <div className="flex items-center gap-3">
              <button 
                onClick={handleSend}
                disabled={!to || !subject || !body || isSending}
                className="flex-1 bg-primary hover:bg-primary-hover text-primary-foreground py-3 rounded-xl flex items-center justify-center gap-2 font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={18} />
                {isSending ? 'Sending...' : 'Send Now'}
              </button>
              
              <button 
                onClick={() => setShowScheduler(!showScheduler)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all border ${
                  showScheduler 
                  ? 'bg-background-card-hover border-primary text-primary' 
                  : 'bg-background border-border hover:bg-background-card-hover text-foreground-muted hover:text-foreground'
                }`}
              >
                <Clock size={18} />
                Schedule
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
