import React from 'react';
import { PRIORITY_COLORS, STATUS_COLORS } from '../../utils/helpers';

export function PriorityBadge({ priority }) {
  const c = PRIORITY_COLORS[priority] || PRIORITY_COLORS['Low'];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${c.bg} ${c.text} ${c.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`}></span>
      {priority}
    </span>
  );
}

export function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] || STATUS_COLORS['Pending'];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`}></span>
      {status}
    </span>
  );
}

export function EscalationBadge({ escalation }) {
  if (escalation === 'Yes') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
        ⚡ Escalated
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
      ✓ Normal
    </span>
  );
}

export function SentimentBadge({ label, score }) {
  const map = {
    Negative: 'bg-red-100 text-red-700',
    Neutral: 'bg-slate-100 text-slate-600',
    Positive: 'bg-green-100 text-green-700',
  };
  const emoji = { Negative: '😠', Neutral: '😐', Positive: '😊' };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${map[label] || map['Neutral']}`}>
      {emoji[label]} {label} ({score?.toFixed(2)})
    </span>
  );
}

export function CategoryBadge({ category }) {
  const icons = { Academic:'🎓', Hostel:'🏠', Technical:'💻', Infrastructure:'🏗️', Finance:'💰', HR:'👥', Safety:'🛡️', Administration:'📋', Transport:'🚌', Examination:'📝', General:'📄' };
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
      {icons[category] || '📄'} {category}
    </span>
  );
}
