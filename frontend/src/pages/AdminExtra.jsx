import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend } from 'recharts';
import toast from 'react-hot-toast';
import AdminSidebar from '../components/admin/AdminSidebar';
import { PriorityBadge, StatusBadge, CategoryBadge } from '../components/common/Badges';
import { formatDate, CHART_COLORS } from '../utils/helpers';
import { getEscalatedGrievances, getCategoryAnalytics, getPriorityAnalytics, getDepartmentAnalytics, getStatusAnalytics, getMonthlyTrends, getSentimentAnalytics } from '../services/api';
import { Spinner, EmptyState } from '../components/common/Loaders';

export function AdminEscalated() {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    getEscalatedGrievances({ limit: 50 })
      .then(res => { setGrievances(res.data.grievances); setTotal(res.data.total); })
      .catch(() => toast.error('Failed to load escalated complaints'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto p-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center text-xl">⚡</div>
            <h1 className="text-2xl font-bold text-slate-800">Escalated Grievances</h1>
          </div>
          <p className="text-slate-500 text-sm ml-13">{total} complaints require immediate attention</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>
        ) : grievances.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
            <EmptyState icon="✅" title="No escalated complaints" description="All grievances are under normal priority — great job!" />
          </div>
        ) : (
          <div className="space-y-3">
            {grievances.map((g, i) => (
              <motion.div key={g._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="bg-white rounded-xl border border-red-100 shadow-sm p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between flex-wrap gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <code className="text-xs font-mono text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">{g.complaint_id}</code>
                      <PriorityBadge priority={g.priority} />
                      <StatusBadge status={g.status} />
                    </div>
                    <div className="font-semibold text-slate-800 mb-1">{g.title}</div>
                    <div className="text-sm text-slate-500 mb-2">{g.user_name} · {g.department} · {formatDate(g.created_at)}</div>
                    {g.escalation_reasons?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {g.escalation_reasons.map((r, j) => (
                          <span key={j} className="text-xs px-2 py-1 bg-red-50 text-red-600 rounded-lg border border-red-100">{r}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <Link to={`/admin/grievance/${g.complaint_id}`} className="btn-primary text-sm py-2 px-5 flex-shrink-0">
                    Review →
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export function AdminAnalytics() {
  const [data, setData] = useState({ category: [], priority: [], department: [], status: [], monthly: [], sentiment: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getCategoryAnalytics(), getPriorityAnalytics(), getDepartmentAnalytics(),
      getStatusAnalytics(), getMonthlyTrends(), getSentimentAnalytics()
    ]).then(([cat, pri, dep, sta, mon, sen]) => {
      setData({
        category: cat.data.data, priority: pri.data.data, department: dep.data.data,
        status: sta.data.data, monthly: mon.data.data, sentiment: sen.data.data
      });
    }).catch(() => toast.error('Failed to load analytics'))
    .finally(() => setLoading(false));
  }, []);

  const PRIORITY_CLR = { Critical: '#ef4444', High: '#f97316', Medium: '#f59e0b', Low: '#10b981' };
  const SENTIMENT_CLR = { Negative: '#ef4444', Neutral: '#94a3b8', Positive: '#10b981' };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800 mb-1">Analytics Dashboard</h1>
          <p className="text-slate-500">Visual insights into your grievance management system</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>
        ) : (
          <div className="space-y-6">
            {/* Monthly Trend */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h2 className="font-bold text-slate-800 mb-1">Monthly Complaint Volume</h2>
              <p className="text-xs text-slate-400 mb-5">Last 6 months of complaint submissions</p>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={data.monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '13px' }} />
                  <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} dot={{ r: 5, fill: '#6366f1' }} name="Complaints" />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Category & Priority */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h2 className="font-bold text-slate-800 mb-5">Category Distribution</h2>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={data.category} layout="vertical">
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis dataKey="category" type="category" tick={{ fontSize: 10, fill: '#64748b' }} width={100} />
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                    <Bar dataKey="count" radius={[0, 6, 6, 0]} name="Complaints">
                      {data.category.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h2 className="font-bold text-slate-800 mb-5">Priority Distribution</h2>
                <div className="flex items-center justify-center">
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={data.priority} cx="50%" cy="50%" outerRadius={100} dataKey="count" nameKey="priority" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                        {data.priority.map((entry, i) => (
                          <Cell key={i} fill={PRIORITY_CLR[entry.priority] || CHART_COLORS[i]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>

            {/* Department & Sentiment */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h2 className="font-bold text-slate-800 mb-5">Department-wise Load</h2>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={data.department} layout="vertical">
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis dataKey="department" type="category" tick={{ fontSize: 9, fill: '#64748b' }} width={120} />
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[0, 6, 6, 0]} name="Count" />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h2 className="font-bold text-slate-800 mb-5">Sentiment Distribution</h2>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={data.sentiment} cx="50%" cy="50%" outerRadius={90} dataKey="count" nameKey="label"
                      label={({ name, value }) => `${name}: ${value}`}>
                      {data.sentiment.map((entry, i) => (
                        <Cell key={i} fill={SENTIMENT_CLR[entry.label] || CHART_COLORS[i]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </motion.div>
            </div>

            {/* Status distribution */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h2 className="font-bold text-slate-800 mb-5">Status Distribution</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data.status}>
                  <XAxis dataKey="status" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Count">
                    {data.status.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          </div>
        )}
      </main>
    </div>
  );
}
