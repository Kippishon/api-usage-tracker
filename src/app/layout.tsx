import Link from 'next/link';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-950">
      <nav className="border-b border-zinc-800 bg-zinc-900/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-xl font-bold text-zinc-100">
              API Tracker
            </Link>
            <div className="flex gap-4">
              <Link href="/" className="text-zinc-400 hover:text-zinc-100 transition-colors">
                Dashboard
              </Link>
              <Link href="/accounts" className="text-zinc-400 hover:text-zinc-100 transition-colors">
                Accounts
              </Link>
              <Link href="/alerts" className="text-zinc-400 hover:text-zinc-100 transition-colors">
                Alerts
              </Link>
            </div>
          </div>
        </div>
      </nav>
      {children}
    </div>
  );
}
