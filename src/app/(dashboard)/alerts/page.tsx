'use client';

import { useEffect, useState } from 'react';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  async function fetchAlerts() {
    try {
      const res = await fetch('/api/alerts');
      const data = await res.json();
      setAlerts(data);
    } catch (err) {
      console.error('Failed to fetch alerts:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="text-zinc-400 p-8">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-zinc-100">Alerts</h1>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
          New Alert Rule
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Rules */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-zinc-200 mb-4">Active Rules</h2>
          {alerts?.activeRules?.length === 0 ? (
            <p className="text-zinc-500">No alert rules configured.</p>
          ) : (
            <div className="space-y-3">
              {alerts?.activeRules?.map((rule: any) => (
                <div key={rule.id} className="border border-zinc-800 rounded p-3">
                  <div className="flex justify-between items-start">
                    <h3 className="font-medium text-zinc-200">{rule.name}</h3>
                    <span className="text-xs text-zinc-500">{rule.provider}</span>
                  </div>
                  <p className="text-sm text-zinc-400 mt-1">
                    {rule.metric} {rule.operator} {rule.threshold}
                  </p>
                  {rule.lastTriggered && (
                    <p className="text-xs text-red-400 mt-1">
                      Last triggered: {new Date(rule.lastTriggered).toLocaleString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Triggers */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-zinc-200 mb-4">Recent Triggers</h2>
          {alerts?.recentTriggers?.length === 0 ? (
            <p className="text-zinc-500">No recent alerts.</p>
          ) : (
            <div className="space-y-3">
              {alerts?.recentTriggers?.map((trigger: any) => (
                <div key={trigger.id} className="border-l-2 border-red-500 pl-3 py-1">
                  <p className="text-sm font-medium text-zinc-200">{trigger.ruleName}</p>
                  <p className="text-xs text-zinc-500">
                    {new Date(trigger.triggeredAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
