import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts';
import toast from 'react-hot-toast';
import AdminSidebar from '../components/admin/AdminSidebar';
import StatCard from '../components/common/StatCard';
import { getOverview, getCategoryAnalytics, getPriorityAnalytics, getMonthlyTrends, getRecentActivity, getDepartmentAnalytics } from '../services/api';
import { CHART_COLORS, timeAgo } from '../utils/helpers';
import { Spinner } from '../components/common/Loaders';

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [category, setCategory] = useState([]);
  const [priority, setPriority] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [activity, setActivity] = useState([]);
  const [department, setDepartment] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getOverview(), getCategoryAnalytics(), getPriorityAnalytics(),
      getMonthlyTrends(), getRecentActivity(), getDepartmentAnalytics()
    ]).then(([ov, cat, pri, mon, act, dep]) => {
      setOverview(ov.data);
      setCategory(cat.data.data);
      setPriority(pri.data.data);
      setMonthly(mon.data.data);
      setActivity(act.data.data);
      setDepartment(dep.data.data);
    }).catch(() => toast.error('Failed to load analytics'))
    .finally(() => setLoading(false));
  }, []);

  const PRIORITY_COLORS_MAP = { Critical: '#ef4444', High: '#f97316', Medium: '#f59e0b', Low: '#10b981' };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-800 mb-1">Admin Dashboard</h1>
            <p className="text-slate-500">Real-time overview of grievance management system</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
                <StatCard label="Total" value={overview?.total} icon="📋" color="indigo" delay={0} />
                <StatCard label="Pending" value={overview?.pending} icon="⏳" color="orange" delay={0.05} />
                <StatCard label="In Progress" value={overview?.in_progress} icon="🔄" color="blue" delay={0.1} />
                <StatCard label="Resolved" value={overview?.resolved} icon="✅" color="green" delay={0.15} />
                <StatCard label="Escalated" value={overview?.escalated} icon="⚡" color="red" delay={0.2} />
                <StatCard label="Critical" value={overview?.critical} icon="🚨" color="red" delay={0.25} />
              </div>

              {/* Charts row 1 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Monthly trend */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                  className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h2 className="font-bold text-slate-800 mb-1">Monthly Complaint Trends</h2>
                  <p className="text-xs text-slate-400 mb-5">Last 6 months</p>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={monthly}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                      <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                      <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 4, fill: '#6366f1' }} name="Complaints" />
                    </LineChart>
                  </ResponsiveContainer>
                </motion.div>

                {/* Priority pie */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                  className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h2 className="font-bold text-slate-800 mb-1">Priority Distribution</h2>
                  <p className="text-xs text-slate-400 mb-5">Across all grievances</p>
                  <div className="flex items-center gap-4">
                    <ResponsiveContainer width="60%" height={180}>
                      <PieChart>
                        <Pie data={priority} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="count" nameKey="priority">
                          {priority.map((entry, i) => (
                            <Cell key={i} fill={PRIORITY_COLORS_MAP[entry.priority] || CHART_COLORS[i]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2">
                      {priority.map((p, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: PRIORITY_COLORS_MAP[p.priority] || CHART_COLORS[i] }}></div>
                          <span className="text-xs text-slate-600">{p.priority}: <strong>{p.count}</strong></span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Charts row 2 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Category bar */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                  className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h2 className="font-bold text-slate-800 mb-5">Category-wise Distribution</h2>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={category} layout="vertical">
                      <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                      <YAxis dataKey="category" type="category" tick={{ fontSize: 10, fill: '#64748b' }} width={90} />
                      <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                      <Bar dataKey="count" fill="#6366f1" radius={[0, 6, 6, 0]} name="Count" />
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>

                {/* Department bar */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
                  className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h2 className="font-bold text-slate-800 mb-5">Department-wise Load</h2>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={department} layout="vertical">
                      <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                      <YAxis dataKey="department" type="category" tick={{ fontSize: 10, fill: '#64748b' }} width={110} />
                      <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                      <Bar dataKey="count" fill="#8b5cf6" radius={[0, 6, 6, 0]} name="Count" />
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>
              </div>

              {/* Recent Activity */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-bold text-slate-800">Recent Activity</h2>
                  <Link to="/admin/grievances" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">View all →</Link>
                </div>
                {activity.length === 0 ? (
                  <p className="text-slate-400 text-sm py-4 text-center">No activity yet</p>
                ) : (
                  <div className="space-y-3">
                    {activity.map((log, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0 text-sm">
                          {log.action_performed.includes('SUBMITTED') ? '📥' :
                            log.action_performed.includes('STATUS') ? '🔄' :
                            log.action_performed.includes('REMARK') ? '💬' : '⚡'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <code className="text-xs text-indigo-600 font-mono">{log.grievance_id}</code>
                            <span className="text-xs font-medium text-slate-700">{log.action_performed}</span>
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">by {log.actor} · {timeAgo(log.timestamp)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
