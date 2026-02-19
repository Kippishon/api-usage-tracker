type UsageGranularity = 'MINUTE' | 'HOUR' | 'DAY' | 'MONTH';

export function getWindow(granularity: UsageGranularity, at: Date) {
  const d = new Date(at);
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth();
  const day = d.getUTCDate();
  const hour = d.getUTCHours();
  const minute = d.getUTCMinutes();

  let start: Date;
  let end: Date;

  switch (granularity) {
    case 'MINUTE':
      start = new Date(Date.UTC(year, month, day, hour, minute, 0, 0));
      end = new Date(Date.UTC(year, month, day, hour, minute + 1, 0, 0));
      break;
    case 'HOUR':
      start = new Date(Date.UTC(year, month, day, hour, 0, 0, 0));
      end = new Date(Date.UTC(year, month, day, hour + 1, 0, 0, 0));
      break;
    case 'DAY':
      start = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
      end = new Date(Date.UTC(year, month, day + 1, 0, 0, 0, 0));
      break;
    case 'MONTH':
      start = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
      end = new Date(Date.UTC(year, month + 1, 1, 0, 0, 0, 0));
      break;
    default:
      start = d;
      end = new Date(d.getTime() + 60000);
  }

  return { start, end };
}

export function formatUsdNano(nano: bigint): string {
  const dollars = Number(nano) / 1_000_000_000;
  return dollars.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return num.toString();
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${(ms / 60000).toFixed(1)}m`;
}

export function timeUntil(date: Date): string {
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  
  if (diff <= 0) return 'now';
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (days > 0) return `${days}d ${hours % 24}h`;
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  return `${minutes}m`;
}
