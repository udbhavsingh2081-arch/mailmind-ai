import { signInWithGoogle } from '@/lib/actions'
import Link from 'next/link'
import { Mail, Sparkles, Clock, Send, BarChart2, AlertCircle } from 'lucide-react'

export default async function LoginPage(props: PageProps<'/login'>) {
  const searchParams = await props.searchParams
  const error = searchParams?.error

  let errorMessage = ''
  if (error === 'OAuthCallbackError' || error === 'redirect_uri_mismatch') {
    errorMessage = 'Google OAuth Redirect URI Mismatch: Add http://localhost:3000/api/auth/callback/google to Authorized Redirect URIs in Google Cloud Console.'
  } else if (error === 'AccessDenied') {
    errorMessage = 'Access Denied: Add your Google account email under "Test Users" in Google Cloud Console OAuth Consent Screen.'
  } else if (error) {
    errorMessage = `Sign-in error (${error}). Ensure your OAuth Client ID & Secret are correctly configured.`
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-background overflow-hidden selection:bg-primary/30">
      {/* Animated Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent-blue/20 rounded-full blur-[120px] mix-blend-screen animate-pulse" style={{ animationDuration: '8s' }} />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-cyan/20 rounded-full blur-[120px] mix-blend-screen animate-pulse" style={{ animationDuration: '10s', animationDelay: '2s' }} />
      <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-primary/20 rounded-full blur-[100px] mix-blend-screen animate-pulse" style={{ animationDuration: '12s', animationDelay: '1s' }} />
      
      {/* Main Login Card */}
      <div className="relative z-10 w-full max-w-md p-6 slide-up">
        <div className="glass-card rounded-3xl p-8 md:p-10 border border-glass shadow-2xl relative overflow-hidden group">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-8 fade-in">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent-blue flex items-center justify-center mb-5 shadow-lg shadow-primary/20 relative">
              <Mail className="w-8 h-8 text-white" />
              <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-accent-amber flex items-center justify-center animate-bounce shadow-md" style={{ animationDuration: '3s' }}>
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold mb-2 tracking-tight">
              <span className="gradient-text">MailMind AI</span>
            </h1>
            <p className="text-foreground-muted text-xs leading-relaxed max-w-[280px]">
              Gmail-Native Email Client with Built-In AI Agents
            </p>
          </div>

          {/* Error Banner if Sign-In Error Occurred */}
          {errorMessage && (
            <div className="mb-6 p-3.5 bg-accent-rose/10 border border-accent-rose/30 rounded-2xl text-accent-rose text-xs space-y-1 slide-up">
              <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Google OAuth Sign-In Issue</span>
              </div>
              <p className="text-[11px] leading-relaxed text-foreground-muted">{errorMessage}</p>
            </div>
          )}

          {/* Feature Highlights */}
          <div className="space-y-2.5 mb-8 fade-in" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center gap-3 text-xs text-foreground-subtle bg-background-secondary/40 p-3 rounded-xl border border-glass/50">
              <div className="w-7 h-7 rounded-lg bg-accent-blue/10 flex items-center justify-center text-accent-blue shrink-0 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <span className="font-medium">AI Thread Summarizer & Replies</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-foreground-subtle bg-background-secondary/40 p-3 rounded-xl border border-glass/50">
              <div className="w-7 h-7 rounded-lg bg-accent-green/10 flex items-center justify-center text-accent-green shrink-0 shadow-sm">
                <Send className="w-3.5 h-3.5" />
              </div>
              <span className="font-medium">Gmail 3-Pane Desktop Client</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-foreground-subtle bg-background-secondary/40 p-3 rounded-xl border border-glass/50">
              <div className="w-7 h-7 rounded-lg bg-accent-amber/10 flex items-center justify-center text-accent-amber shrink-0 shadow-sm">
                <Clock className="w-3.5 h-3.5" />
              </div>
              <span className="font-medium">Autonomous Follow-Up Agent</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 fade-in" style={{ animationDelay: '400ms' }}>
            <form action={signInWithGoogle}>
              <button type="submit" className="w-full glow-button bg-foreground text-background font-semibold py-3 px-5 rounded-xl flex items-center justify-center gap-2.5 hover:scale-[1.02] transition-all active:scale-[0.98] shadow-md text-xs">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Sign in with Google
              </button>
            </form>

            <Link 
              href="/dashboard?demo=true" 
              className="w-full text-center py-3 px-5 rounded-xl font-medium text-xs text-foreground-muted bg-background-secondary/40 hover:bg-background-secondary hover:text-foreground transition-all border border-transparent hover:border-glass"
            >
              Open Email Workspace (Demo Mode)
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
