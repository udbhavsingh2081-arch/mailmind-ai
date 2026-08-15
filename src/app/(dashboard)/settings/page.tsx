'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Mail, Key, Sparkles, MonitorPlay, Save, CheckCircle2, ArrowLeft } from 'lucide-react';

export default function SettingsPage() {
  const [aiProvider, setAiProvider] = useState('openai');
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [signature, setSignature] = useState('');
  const [demoMode, setDemoMode] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    setAiProvider(localStorage.getItem('mailmind_ai_provider') || 'openai');
    setApiKey(localStorage.getItem('mailmind_api_key') || '');
    setSignature(localStorage.getItem('mailmind_signature') || '');
    setDemoMode(localStorage.getItem('mailmind_demo') === 'true');
  }, []);

  const handleSave = () => {
    localStorage.setItem('mailmind_ai_provider', aiProvider);
    localStorage.setItem('mailmind_api_key', apiKey);
    localStorage.setItem('mailmind_signature', signature);
    
    setSavedMessage('Settings saved successfully!');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  const toggleDemoMode = () => {
    const newValue = !demoMode;
    setDemoMode(newValue);
    if (newValue) {
      localStorage.setItem('mailmind_demo', 'true');
    } else {
      localStorage.removeItem('mailmind_demo');
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto min-h-screen text-foreground fade-in pb-20">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline font-medium mb-4">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Inbox Workspace
      </Link>
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Settings</h1>
          <p className="text-foreground-muted mt-2">Manage your account and preferences</p>
        </div>
        <button
          onClick={handleSave}
          className="glow-button px-6 py-2.5 rounded-lg font-medium flex items-center gap-2"
        >
          <Save size={18} />
          Save Changes
        </button>
      </div>

      {savedMessage && (
        <div className="mb-6 p-4 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 flex items-center gap-3 slide-up">
          <CheckCircle2 size={20} />
          {savedMessage}
        </div>
      )}

      <div className="space-y-6">
        {/* Gmail Connection */}
        <div className="glass-card p-6 border border-border rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary-subtle text-primary rounded-lg">
              <Mail size={24} />
            </div>
            <h2 className="text-xl font-semibold">Gmail Connection</h2>
          </div>
          <div className="p-4 bg-background-secondary rounded-lg border border-border space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${demoMode ? 'bg-amber-400' : 'bg-accent-green'} pulse-dot`} />
                <div>
                  <p className="font-medium">{demoMode ? 'Demo Mode Active' : 'Connected'}</p>
                  <p className="text-sm text-foreground-muted">
                    {demoMode ? 'Mock connection for demonstration' : 'Active email client'}
                  </p>
                </div>
              </div>
              <Link href="/login" className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-colors shadow-sm">
                Connect via OAuth
              </Link>
            </div>

            <div className="pt-3 border-t border-border/50 space-y-2">
              <label className="text-xs font-medium text-foreground-subtle">Set Custom Email Address Manually</label>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="e.g. udbhavsingh2081@gmail.com"
                  className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                  onBlur={(e) => {
                    if (e.target.value && e.target.value.includes('@')) {
                      localStorage.setItem('mailmind_custom_email', e.target.value.trim())
                    }
                  }}
                />
                <button
                  onClick={() => alert('Custom email saved!')}
                  className="px-4 py-2 bg-background-card hover:bg-background-card-hover border border-border rounded-lg text-xs font-semibold"
                >
                  Save Email
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* AI Provider */}
        <div className="glass-card p-6 border border-border rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary-subtle text-primary rounded-lg">
              <Sparkles size={24} />
            </div>
            <h2 className="text-xl font-semibold">AI Configuration</h2>
          </div>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground-subtle mb-3">AI Provider</label>
              <div className="flex gap-4">
                <label className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-lg border cursor-pointer transition-all ${aiProvider === 'openai' ? 'border-primary bg-primary/10' : 'border-border bg-background-secondary hover:border-foreground-muted'}`}>
                  <input type="radio" name="provider" value="openai" checked={aiProvider === 'openai'} onChange={() => setAiProvider('openai')} className="sr-only" />
                  <span className="font-medium">OpenAI</span>
                </label>
                <label className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-lg border cursor-pointer transition-all ${aiProvider === 'gemini' ? 'border-primary bg-primary/10' : 'border-border bg-background-secondary hover:border-foreground-muted'}`}>
                  <input type="radio" name="provider" value="gemini" checked={aiProvider === 'gemini'} onChange={() => setAiProvider('gemini')} className="sr-only" />
                  <span className="font-medium">Gemini</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground-subtle mb-2">API Key</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-foreground-muted">
                  <Key size={18} />
                </div>
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 bg-background-secondary border border-border rounded-lg text-foreground focus:outline-none focus:border-primary transition-colors"
                  placeholder={`Enter your ${aiProvider === 'openai' ? 'OpenAI' : 'Gemini'} API key`}
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm font-medium text-primary hover:text-primary-hover"
                >
                  {showKey ? 'Hide' : 'Show'}
                </button>
              </div>
              <p className="text-xs text-foreground-muted mt-2">Your key is stored locally in your browser.</p>
            </div>
          </div>
        </div>

        {/* Email Signature */}
        <div className="glass-card p-6 border border-border rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-xl font-semibold">Email Signature</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <textarea
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                className="w-full h-32 bg-background-secondary border border-border rounded-lg p-3 text-foreground focus:outline-none focus:border-primary transition-colors"
                placeholder="Best regards,&#10;John Doe&#10;CEO, Company"
              />
            </div>
            <div className="p-4 bg-background border border-border rounded-lg flex flex-col justify-center min-h-[8rem]">
              <p className="text-sm text-foreground-muted mb-2">Preview:</p>
              <div className="text-sm whitespace-pre-wrap text-foreground">
                {signature || <span className="italic opacity-50">No signature set</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Demo Mode */}
        <div className="glass-card p-6 border border-border rounded-xl flex items-center justify-between">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-accent-amber/20 text-accent-amber rounded-lg mt-1">
              <MonitorPlay size={24} />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Demo Mode</h2>
              <p className="text-sm text-foreground-muted">Use mock data for demonstration. No Gmail connection needed.</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={demoMode} onChange={toggleDemoMode} />
            <div className="w-14 h-7 bg-background-secondary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary"></div>
          </label>
        </div>
      </div>
    </div>
  );
}
