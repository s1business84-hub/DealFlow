import "./globals.css";

export const metadata = {
  title: "LeadBot AI — Real Estate Lead Intelligence",
  description: "AI-powered WhatsApp lead qualification for Dubai real estate brokers",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-surface-0 text-white antialiased">
        {/* Ambient background glow */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-brand-600/8 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-brand-400/5 blur-3xl" />
        </div>

        <div className="relative flex min-h-screen flex-col">
          {/* Top nav */}
          <header className="sticky top-0 z-50 border-b border-white/5 bg-surface-0/80 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
              <a href="/dashboard" className="flex items-center gap-3 group">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-500/25 transition-shadow group-hover:shadow-brand-500/40">
                  <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                  </svg>
                </div>
                <div>
                  <span className="text-lg font-bold tracking-tight">LeadBot</span>
                  <span className="ml-1.5 rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-400">AI</span>
                </div>
              </a>

              <nav className="hidden items-center gap-1 md:flex">
                <a href="/dashboard" className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-white">
                  Dashboard
                </a>
                <a href="/pipeline" className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-white">
                  Pipeline
                </a>
                <a href="/analytics" className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-white">
                  Analytics
                </a>
              </nav>

              <div className="flex items-center gap-3">
                <a
                  href="/api/simulate"
                  className="group flex items-center gap-2 rounded-lg bg-brand-600/10 px-3.5 py-2 text-sm font-medium text-brand-400 ring-1 ring-brand-500/20 transition-all hover:bg-brand-600/20 hover:ring-brand-500/40"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse-dot" />
                  Demo Mode
                </a>
                <div className="h-8 w-8 rounded-full bg-linear-to-br from-brand-400 to-brand-600 ring-2 ring-white/10" />
              </div>
            </div>
          </header>

          {/* Main */}
          <main className="flex-1">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
              {children}
            </div>
          </main>

          {/* Footer */}
          <footer className="border-t border-white/5 py-6">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6">
              <div className="text-xs text-zinc-600">
                LeadBot AI — WhatsApp → Claude Opus → Broker Pipeline
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                System Online
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
