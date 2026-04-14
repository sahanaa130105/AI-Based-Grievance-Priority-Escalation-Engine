import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { trackGrievance } from '../services/api';
import { PriorityBadge, StatusBadge, EscalationBadge, CategoryBadge } from '../components/common/Badges';
import { formatDateTime, formatDate } from '../utils/helpers';

export default function TrackComplaint() {
  const [complaintId, setComplaintId] = useState('');
  const [grievance, setGrievance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!complaintId.trim()) return;
    setLoading(true);
    setGrievance(null);
    setNotFound(false);
    try {
      const res = await trackGrievance(complaintId.trim().toUpperCase());
      setGrievance(res.data.grievance);
    } catch (err) {
      if (err.response?.status === 404) setNotFound(true);
      else toast.error('Tracking failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-14">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Hero */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200">
            <span className="text-3xl">🔍</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Track Your Complaint</h1>
          <p className="text-slate-500">Enter your Complaint ID to check real-time status — no login required.</p>
        </div>

        {/* Search form */}
        <form onSubmit={handleTrack} className="flex gap-3 mb-8">
          <input
            type="text"
            value={complaintId}
            onChange={e => setComplaintId(e.target.value)}
            className="input-field flex-1 font-mono text-center uppercase placeholder-slate-300"
            placeholder="GRV-2024-XXXXXX"
            maxLength={20}
          />
          <button type="submit" disabled={loading || !complaintId.trim()} className="btn-primary px-8">
            {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : 'Track'}
          </button>
        </form>

        {/* Not found */}
        <AnimatePresence>
          {notFound && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
              <div className="text-3xl mb-2">❌</div>
              <h3 className="font-bold text-red-700">Complaint Not Found</h3>
              <p className="text-red-600 text-sm mt-1">No grievance found with ID <code className="font-mono bg-red-100 px-1 rounded">{complaintId}</code></p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Result */}
        <AnimatePresence>
          {grievance && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
              {/* Header card */}
              <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-7 text-white">
                <div className="flex items-start justify-between flex-wrap gap-4">
                  <div>
                    <div className="text-indigo-200 text-sm mb-1">Complaint Found</div>
                    <div className="text-2xl font-bold font-mono mb-2">{grievance.complaint_id}</div>
                    <div className="text-lg font-semibold mb-3">{grievance.title}</div>
                    <div className="flex flex-wrap gap-2">
                      <CategoryBadge category={grievance.category} />
                    </div>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={grievance.status} />
                    <div className="text-indigo-200 text-sm mt-3">Submitted: {formatDate(grievance.created_at)}</div>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="font-bold text-slate-800 mb-5">Complaint Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Priority', value: <PriorityBadge priority={grievance.priority} /> },
                    { label: 'Escalation', value: <EscalationBadge escalation={grievance.escalation} /> },
                    { label: 'Department', value: <span className="text-sm font-semibold text-slate-700">{grievance.department}</span> },
                    { label: 'Est. Resolution', value: <span className="text-sm font-semibold text-indigo-600">{grievance.estimated_resolution}</span> },
                  ].map(item => (
                    <div key={item.label}>
                      <div className="text-xs text-slate-400 mb-1">{item.label}</div>
                      {item.value}
                    </div>
                  ))}
                </div>
              </div>

              {/* Status timeline */}
              {grievance.status_history?.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h3 className="font-bold text-slate-800 mb-5">Status History</h3>
                  <div className="space-y-4">
                    {grievance.status_history.map((entry, i) => (
                      <div key={i} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-1 ${i === 0 ? 'bg-indigo-500' : 'bg-slate-300'}`}></div>
                          {i < grievance.status_history.length - 1 && <div className="w-0.5 flex-1 bg-slate-100 mt-1"></div>}
                        </div>
                        <div className="pb-4">
                          <div className="flex items-center gap-2 mb-1">
                            <StatusBadge status={entry.status} />
                            <span className="text-xs text-slate-400">{formatDateTime(entry.updated_at)}</span>
                          </div>
                          {entry.note && <p className="text-sm text-slate-600">{entry.note}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {!grievance && !notFound && !loading && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { icon: '🔢', title: 'Enter ID', desc: 'Use the complaint ID you received when submitting' },
              { icon: '⚡', title: 'Instant Results', desc: 'No login required — check from any device' },
              { icon: '📊', title: 'Full Timeline', desc: 'See status updates and admin actions in real time' },
            ].map(f => (
              <div key={f.title} className="bg-white rounded-xl p-5 border border-slate-100 text-center">
                <div className="text-3xl mb-3">{f.icon}</div>
                <div className="font-semibold text-slate-700 text-sm mb-1">{f.title}</div>
                <div className="text-xs text-slate-400">{f.desc}</div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
