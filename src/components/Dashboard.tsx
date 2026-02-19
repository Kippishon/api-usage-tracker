'use client';

import { useEffect, useState } from 'react';

interface Account {
  id: string;
  label: string;
  provider: string;
  category: string;
  isActive: boolean;
  lastUsedAt: string | null;
  stats: {
    today: string;
    week: string;
    month: string;
  };
  rateLimit: {
    scope: string;
    remaining: number;
    limit: number;
    percent: number;
    resetAt: string;
  } | null;
  credits: {
    remaining: string | null;
    currency: string;
  } | null;
}

interface Summary {
  totalToday: string;
  totalWeek: string;
  totalMonth: string;
  activeAccounts: number;
  totalRequests: number;
}

export default function Dashboard() {
  const [data, setData] = useState<{ summary: Summary; accounts: Account[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  async function fetchData() {
    try {
      const res = await fetch('/api/dashboard/summary');
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="text-zinc-400">Loading...</div>;
  if (error) return <div className="text-red-400">Error: {error}</div>;
  if (!data) return null;

  const paidAccounts = data.accounts.filter((a) => a.category === 'PAID');
  const freeAccounts = data.accounts.filter((a) => a.category === 'FREE');

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryCard title="Today" value={data.summary.totalToday} />
        <SummaryCard title="This Week" value={data.summary.totalWeek} />
        <SummaryCard title="This Month" value={data.summary.totalMonth} />
        <SummaryCard title="Active Accounts" value={data.summary.activeAccounts.toString()} />
      </div>

      {/* Free Tier Section */}
      {freeAccounts.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-4 text-zinc-200">Free Tier Quotas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {freeAccounts.map((account) => (
              <AccountCard key={account.id} account={account} />
            ))}
          </div>
        </section>
      )}

      {/* Paid Services Section */}
      {paidAccounts.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-4 text-zinc-200">Paid Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paidAccounts.map((account) => (
              <AccountCard key={account.id} account={account} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function SummaryCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
      <div className="text-sm text-zinc-400">{title}</div>
      <div className="text-2xl font-bold text-zinc-100">{value}</div>
    </div>
  );
}

function AccountCard({ account }: { account: Account }) {
  const timeLeft = account.rateLimit?.resetAt 
    ? getTimeLeft(new Date(account.rateLimit.resetAt))
    : null;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-zinc-100">{account.label}</h3>
          <p className="text-sm text-zinc-400">{account.provider}</p>
        </div>
        <span className={`text-xs px-2 py-1 rounded ${account.isActive ? 'bg-green-900/50 text-green-400' : 'bg-zinc-800 text-zinc-500'}`}>
          {account.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>

      {account.category === 'FREE' && account.rateLimit && (
        <div className="mb-3">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-zinc-400">{account.rateLimit.scope}</span>
            <span className={account.rateLimit.percent < 20 ? 'text-red-400' : 'text-zinc-300'}>
              {account.rateLimit.remaining} / {account.rateLimit.limit}
            </span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all ${
                account.rateLimit.percent < 20 ? 'bg-red-500' : 
                account.rateLimit.percent < 50 ? 'bg-yellow-500' : 'bg-green-500'
              }`}
              style={{ width: `${account.rateLimit.percent}%` }}
            />
          </div>
          {timeLeft && (
            <p className="text-xs text-zinc-500 mt-1">Resets in {timeLeft}</p>
          )}
        </div>
      )}

      {account.category === 'PAID' && (
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-zinc-400">Today:</span>
            <span className="text-zinc-200">{account.stats.today}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">This Week:</span>
            <span className="text-zinc-200">{account.stats.week}</span>
          </div>
          {account.credits?.remaining && (
            <div className="flex justify-between">
              <span className="text-zinc-400">Credits:</span>
              <span className="text-zinc-200">{account.credits.remaining}</span>
            </div>
          )}
        </div>
      )}

      {account.lastUsedAt && (
        <p className="text-xs text-zinc-500 mt-3">
          Last used: {new Date(account.lastUsedAt).toLocaleString()}
        </p>
      )}
    </div>
  );
}

function getTimeLeft(resetAt: Date): string {
  const now = new Date();
  const diff = resetAt.getTime() - now.getTime();
  
  if (diff <= 0) return 'soon';
  
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}
