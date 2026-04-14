import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ label, value, icon, color = 'indigo', trend, delay = 0 }) {
  const colorMap = {
    indigo: { bg: 'bg-indigo-50', icon: 'bg-indigo-600', text: 'text-indigo-600', ring: 'shadow-indigo-100' },
    red:    { bg: 'bg-red-50', icon: 'bg-red-500', text: 'text-red-600', ring: 'shadow-red-100' },
    green:  { bg: 'bg-green-50', icon: 'bg-green-600', text: 'text-green-600', ring: 'shadow-green-100' },
    orange: { bg: 'bg-orange-50', icon: 'bg-orange-500', text: 'text-orange-600', ring: 'shadow-orange-100' },
    violet: { bg: 'bg-violet-50', icon: 'bg-violet-600', text: 'text-violet-600', ring: 'shadow-violet-100' },
    blue:   { bg: 'bg-blue-50', icon: 'bg-blue-600', text: 'text-blue-600', ring: 'shadow-blue-100' },
    slate:  { bg: 'bg-slate-50', icon: 'bg-slate-500', text: 'text-slate-600', ring: 'shadow-slate-100' },
  };
  const c = colorMap[color] || colorMap['indigo'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={`bg-white rounded-2xl p-6 shadow-sm shadow-slate-100 border border-slate-100 hover:shadow-md hover:shadow-slate-100 transition-shadow`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
          <p className={`text-3xl font-bold ${c.text}`}>{value ?? '—'}</p>
          {trend && <p className="text-xs text-slate-400 mt-1">{trend}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl ${c.icon} flex items-center justify-center shadow-lg ${c.ring} flex-shrink-0`}>
          <span className="text-white text-xl">{icon}</span>
        </div>
      </div>
    </motion.div>
  );
}
