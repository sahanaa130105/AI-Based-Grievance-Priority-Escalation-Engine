import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { getGrievance } from '../services/api';
import { PriorityBadge, StatusBadge, EscalationBadge, SentimentBadge, CategoryBadge } from '../components/common/Badges';
import { formatDateTime, formatDate } from '../utils/helpers';
import { PageLoader } from '../components/common/Loaders';

export default function ComplaintDetails() {
  const { id } = useParams();
  const [grievance, setGrievance] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getGrievance(id)
      .then(res => setGrievance(res.data.grievance))
      .catch(() => toast.error('Complaint not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader />;
  if (!grievance) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="text-5xl mb-4">🔍</div>
      <h2 className="text-xl font-bold text-slate-700 mb-2">Complaint Not Found</h2>
      <Link to="/dashboard" className="btn-primary mt-4">← Back to Dashboard</Link>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Back */}
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-6 text-sm font-medium">
          ← Back to My Complaints
        </Link>

        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-8 text-white mb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-indigo-200 text-sm mb-1">Complaint ID</div>
              <div className="text-2xl font-bold font-mono mb-2">{grievance.complaint_id}</div>
              <div className="text-lg font-semibold mb-3">{grievance.title}</div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={grievance.status} />
                <EscalationBadge escalation={grievance.escalation} />
              </div>
            </div>
            <div className="text-right text-indigo-200 text-sm">
              <div>Submitted: {formatDate(grievance.created_at)}</div>
              <div>Updated: {formatDate(grievance.updated_at)}</div>
              <div className="mt-2 text-white font-semibold">{grievance.department}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-bold text-slate-800 mb-4">Complaint Description</h3>
              <p className="text-slate-600 leading-relaxed">{grievance.description}</p>
              {grievance.attachment_path && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <a href={`http://localhost:5000${grievance.attachment_path}`} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                    📎 View Attachment
                  </a>
                </div>
              )}
            </div>

            {/* Status Timeline */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-bold text-slate-800 mb-5">Status Timeline</h3>
              <div className="space-y-4">
                {grievance.status_history?.map((entry, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-indigo-500 flex-shrink-0 mt-1"></div>
                      {i < grievance.status_history.length - 1 && <div className="w-0.5 flex-1 bg-slate-100 mt-1"></div>}
                    </div>
                    <div className="pb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <StatusBadge status={entry.status} />
                        <span className="text-xs text-slate-400">{formatDateTime(entry.updated_at)}</span>
                      </div>
                      {entry.note && <p className="text-sm text-slate-600">{entry.note}</p>}
                      <p className="text-xs text-slate-400 mt-1">by {entry.updated_by}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Admin Remarks */}
            {grievance.remarks?.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="font-bold text-slate-800 mb-5">Admin Remarks</h3>
                <div className="space-y-4">
                  {grievance.remarks.map((r, i) => (
                    <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-sm text-slate-700">{r.text}</p>
                      <p className="text-xs text-slate-400 mt-2">{r.added_by} · {formatDateTime(r.created_at)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* AI Predictions */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-bold text-slate-800 mb-4 text-sm">🤖 AI Analysis</h3>
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-slate-400 mb-1">Category</div>
                  <CategoryBadge category={grievance.category} />
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Priority</div>
                  <PriorityBadge priority={grievance.priority} />
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Sentiment</div>
                  <SentimentBadge label={grievance.sentiment_label} score={grievance.sentiment_score} />
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Est. Resolution</div>
                  <span className="text-sm font-semibold text-indigo-600">{grievance.estimated_resolution}</span>
                </div>
              </div>
            </div>

            {/* Urgency Keywords */}
            {grievance.urgency_keywords?.length > 0 && (
              <div className="bg-red-50 rounded-2xl border border-red-100 p-5">
                <h3 className="font-bold text-red-700 mb-3 text-sm">⚠️ Urgency Keywords</h3>
                <div className="flex flex-wrap gap-1.5">
                  {grievance.urgency_keywords.map(kw => (
                    <span key={kw} className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-lg font-medium">{kw}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Escalation reasons */}
            {grievance.escalation === 'Yes' && grievance.escalation_reasons?.length > 0 && (
              <div className="bg-orange-50 rounded-2xl border border-orange-100 p-5">
                <h3 className="font-bold text-orange-700 mb-3 text-sm">⚡ Escalation Reasons</h3>
                <ul className="space-y-1.5">
                  {grievance.escalation_reasons.map((r, i) => (
                    <li key={i} className="text-xs text-orange-600 flex items-start gap-1.5">
                      <span className="mt-0.5">•</span>{r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Similar complaint */}
            {grievance.is_similar && grievance.similar_to && (
              <div className="bg-amber-50 rounded-2xl border border-amber-100 p-5">
                <h3 className="font-bold text-amber-700 mb-2 text-sm">🔁 Duplicate Detected</h3>
                <p className="text-xs text-amber-600">Similar to: <code className="font-mono">{grievance.similar_to}</code></p>
                <p className="text-xs text-amber-500 mt-1">Similarity: {(grievance.similarity_score * 100).toFixed(1)}%</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
