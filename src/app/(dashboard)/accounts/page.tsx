'use client';

import { useEffect, useState } from 'react';

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAccounts();
  }, []);

  async function fetchAccounts() {
    try {
      const res = await fetch('/api/dashboard/summary');
      const data = await res.json();
      setAccounts(data.accounts || []);
    } catch (err) {
      console.error('Failed to fetch accounts:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="text-zinc-400 p-8">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-zinc-100">Accounts</h1>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
          Add Account
        </button>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-zinc-800/50">
            <tr>
              <th className="text-left px-4 py-3 text-zinc-400 font-medium">Label</th>
              <th className="text-left px-4 py-3 text-zinc-400 font-medium">Provider</th>
              <th className="text-left px-4 py-3 text-zinc-400 font-medium">Type</th>
              <th className="text-left px-4 py-3 text-zinc-400 font-medium">Today</th>
              <th className="text-left px-4 py-3 text-zinc-400 font-medium">Status</th>
              <th className="text-left px-4 py-3 text-zinc-400 font-medium">Last Used</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account) => (
              <tr key={account.id} className="border-t border-zinc-800">
                <td className="px-4 py-3 text-zinc-200">{account.label}</td>
                <td className="px-4 py-3 text-zinc-400">{account.provider}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded ${
                    account.category === 'PAID' ? 'bg-purple-900/50 text-purple-400' : 'bg-blue-900/50 text-blue-400'
                  }`}>
                    {account.category}
                  </span>
                </td>
                <td className="px-4 py-3 text-zinc-200">{account.stats.today}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded ${
                    account.isActive ? 'bg-green-900/50 text-green-400' : 'bg-zinc-800 text-zinc-500'
                  }`}>
                    {account.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-zinc-500 text-sm">
                  {account.lastUsedAt ? new Date(account.lastUsedAt).toLocaleDateString() : 'Never'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
