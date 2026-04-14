import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { getMyGrievances } from '../services/api';
import { PriorityBadge, StatusBadge, EscalationBadge, CategoryBadge } from '../components/common/Badges';
import { formatDate, formatDateTime } from '../utils/helpers';
import { EmptyState, Spinner } from '../components/common/Loaders';

export default function MyComplaints() {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    fetchGrievances();
  }, [page]);

  const fetchGrievances = async () => {
    setLoading(true);
    try {
      const res = await getMyGrievances({ page, limit: 10 });
      setGrievances(res.data.grievances);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: grievances.length,
    pending: grievances.filter(g => g.status === 'Pending').length,
    resolved: grievances.filter(g => g.status === 'Resolved').length,
    escalated: grievances.filter(g => g.escalation === 'Yes').length,
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-1">My Complaints</h1>
            <p className="text-slate-500">Track all your submitted grievances</p>
          </div>
          <Link to="/submit" className="btn-primary">+ Submit New</Link>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: total, icon: '📋', color: 'bg-indigo-50 text-indigo-700' },
            { label: 'Pending', value: grievances.filter(g=>g.status==='Pending').length, icon: '⏳', color: 'bg-amber-50 text-amber-700' },
            { label: 'Resolved', value: grievances.filter(g=>g.status==='Resolved').length, icon: '✅', color: 'bg-green-50 text-green-700' },
            { label: 'Escalated', value: grievances.filter(g=>g.escalation==='Yes').length, icon: '⚡', color: 'bg-red-50 text-red-700' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${s.color}`}>{s.icon}</div>
                <div>
                  <div className="text-2xl font-bold text-slate-800">{s.value}</div>
                  <div className="text-xs text-slate-500">{s.label}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Spinner size="lg" />
            </div>
          ) : grievances.length === 0 ? (
            <EmptyState icon="📋" title="No complaints yet"
              description="You haven't submitted any grievances. Click the button above to get started."
              action={<Link to="/submit" className="btn-primary">Submit First Complaint</Link>}
            />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Complaint ID</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Title</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Category</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Priority</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Date</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {grievances.map((g) => (
                      <tr key={g._id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <code className="text-xs font-mono text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">{g.complaint_id}</code>
                            {g.escalation === 'Yes' && <span className="text-red-500 text-xs" title="Escalated">⚡</span>}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-slate-800 max-w-xs truncate">{g.title}</div>
                          <div className="text-xs text-slate-400">{g.department}</div>
                        </td>
                        <td className="px-6 py-4"><CategoryBadge category={g.category} /></td>
                        <td className="px-6 py-4"><PriorityBadge priority={g.priority} /></td>
                        <td className="px-6 py-4"><StatusBadge status={g.status} /></td>
                        <td className="px-6 py-4 text-xs text-slate-500">{formatDate(g.created_at)}</td>
                        <td className="px-6 py-4">
                          <Link to={`/complaint/${g.complaint_id}`} className="text-indigo-600 text-sm font-medium hover:text-indigo-700">View →</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-slate-100">
                {grievances.map((g) => (
                  <div key={g._id} className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <code className="text-xs font-mono text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">{g.complaint_id}</code>
                      <PriorityBadge priority={g.priority} />
                    </div>
                    <div className="text-sm font-medium text-slate-800 mb-2">{g.title}</div>
                    <div className="flex items-center gap-2 mb-3">
                      <StatusBadge status={g.status} />
                      <CategoryBadge category={g.category} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">{formatDate(g.created_at)}</span>
                      <Link to={`/complaint/${g.complaint_id}`} className="text-indigo-600 text-sm font-medium">View →</Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
                  <span className="text-sm text-slate-500">Page {page} of {pages}</span>
                  <div className="flex gap-2">
                    <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
                      className="px-4 py-2 rounded-lg border border-slate-200 text-sm disabled:opacity-40 hover:bg-slate-50">← Prev</button>
                    <button onClick={() => setPage(p => Math.min(pages, p+1))} disabled={page === pages}
                      className="px-4 py-2 rounded-lg border border-slate-200 text-sm disabled:opacity-40 hover:bg-slate-50">Next →</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
