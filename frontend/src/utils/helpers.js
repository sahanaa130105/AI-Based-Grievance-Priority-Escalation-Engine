export const PRIORITY_COLORS = {
  Critical: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500', badge: 'badge-critical' },
  High:     { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500', badge: 'badge-high' },
  Medium:   { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200', dot: 'bg-yellow-500', badge: 'badge-medium' },
  Low:      { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500', badge: 'badge-low' },
};

export const STATUS_COLORS = {
  Pending:     { bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-400' },
  'In Progress': { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  Resolved:    { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500' },
  Escalated:   { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' },
  Closed:      { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400' },
};

export const CATEGORY_ICONS = {
  Academic: '🎓', Hostel: '🏠', Technical: '💻', Infrastructure: '🏗️',
  Finance: '💰', HR: '👥', Safety: '🛡️', Administration: '📋',
  Transport: '🚌', Examination: '📝', General: '📄',
};

export const CATEGORIES = ['Academic','Hostel','Technical','Infrastructure','Finance','HR','Safety','Administration','Transport','Examination'];
export const PRIORITIES = ['Low','Medium','High','Critical'];
export const STATUSES = ['Pending','In Progress','Resolved','Escalated','Closed'];
export const DEPARTMENTS = ['IT Support','Hostel Office','Accounts','Academic Cell','Maintenance','Safety/Security Team','Exam Cell','Admin Office','Transport Office','HR Department'];

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function getSentimentColor(score) {
  if (score <= -0.4) return 'text-red-600';
  if (score <= -0.1) return 'text-orange-600';
  if (score >= 0.1) return 'text-green-600';
  return 'text-slate-500';
}

export const CHART_COLORS = ['#6366f1','#8b5cf6','#06b6d4','#f59e0b','#ef4444','#10b981','#f97316','#ec4899','#14b8a6','#a855f7'];
