import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import AdminSidebar from '../components/admin/AdminSidebar';
import { PriorityBadge, StatusBadge, EscalationBadge, CategoryBadge } from '../components/common/Badges';
import { formatDate, CATEGORIES, PRIORITIES, STATUSES } from '../utils/helpers';
import { getAllGrievances } from '../services/api';
import { Spinner, EmptyState } from '../components/common/Loaders';

export default function AdminGrievances() {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filters, setFilters] = useState({ search: '', category: '', priority: '', status: '', escalation: '' });
  const [appliedFilters, setAppliedFilters] = useState({});

  const fetchGrievances = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15, ...appliedFilters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await getAllGrievances(params);
      setGrievances(res.data.grievances);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch {
      toast.error('Failed to fetch grievances');
    } finally {
      setLoading(false);
    }
  }, [page, appliedFilters]);

  useEffect(() => { fetchGrievances(); }, [fetchGrievances]);

  const applyFilters = () => { setAppliedFilters({...filters}); setPage(1); };
  const clearFilters = () => { setFilters({ search: '', category: '', priority: '', status: '', escalation: '' }); setAppliedFilters({}); setPage(1); };

  const hasActiveFilters = Object.values(appliedFilters).some(v => v);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">All Grievances</h1>
              <p className="text-slate-500 text-sm mt-1">{total} total complaints</p>
            </div>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="text-sm text-red-500 hover:text-red-600 font-medium border border-red-200 px-4 py-2 rounded-xl hover:bg-red-50">
                ✕ Clear Filters
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
              <input
                type="text" placeholder="Search complaints, ID, user..."
                className="input-field col-span-1 md:col-span-1 text-sm py-2.5"
                value={filters.search} onChange={e => setFilters({...filters, search: e.target.value})}
                onKeyDown={e => e.key === 'Enter' && applyFilters()}
              />
              <select className="input-field text-sm py-2.5" value={filters.category} onChange={e => setFilters({...filters, category: e.target.value})}>
                <option value="">All Categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select className="input-field text-sm py-2.5" value={filters.priority} onChange={e => setFilters({...filters, priority: e.target.value})}>
                <option value="">All Priorities</option>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <select className="input-field text-sm py-2.5" value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})}>
                <option value="">All Statuses</option>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <select className="input-field text-sm py-2.5" value={filters.escalation} onChange={e => setFilters({...filters, escalation: e.target.value})}>
                <option value="">All Escalation</option>
                <option value="Yes">Escalated</option>
                <option value="No">Normal</option>
              </select>
            </div>
            <div className="mt-3 flex gap-2 justify-end">
              <button onClick={applyFilters} className="btn-primary text-sm py-2 px-5">Apply Filters</button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>
            ) : grievances.length === 0 ? (
              <EmptyState icon="📋" title="No grievances found" description="No complaints match your current filters." />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {['Complaint ID', 'Title / User', 'Category', 'Priority', 'Escalation', 'Status', 'Date', 'Action'].map(h => (
                          <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {grievances.map((g) => (
                        <tr key={g._id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3">
                            <code className="text-xs font-mono text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg whitespace-nowrap">{g.complaint_id}</code>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm font-medium text-slate-800 max-w-[200px] truncate">{g.title}</div>
                            <div className="text-xs text-slate-400">{g.user_name} · {g.department}</div>
                          </td>
                          <td className="px-4 py-3"><CategoryBadge category={g.category} /></td>
                          <td className="px-4 py-3"><PriorityBadge priority={g.priority} /></td>
                          <td className="px-4 py-3"><EscalationBadge escalation={g.escalation} /></td>
                          <td className="px-4 py-3"><StatusBadge status={g.status} /></td>
                          <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{formatDate(g.created_at)}</td>
                          <td className="px-4 py-3">
                            <Link to={`/admin/grievance/${g.complaint_id}`}
                              className="text-indigo-600 text-sm font-medium hover:text-indigo-700 whitespace-nowrap">
                              Review →
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
                  <span className="text-sm text-slate-500">Showing {grievances.length} of {total} complaints</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
                      className="px-3 py-2 rounded-lg border border-slate-200 text-sm disabled:opacity-40 hover:bg-slate-50 transition-colors">←</button>
                    <span className="text-sm text-slate-600 px-2">Page {page} / {pages}</span>
                    <button onClick={() => setPage(p => Math.min(pages, p+1))} disabled={page === pages}
                      className="px-3 py-2 rounded-lg border border-slate-200 text-sm disabled:opacity-40 hover:bg-slate-50 transition-colors">→</button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
