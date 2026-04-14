import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import AdminSidebar from '../components/admin/AdminSidebar';
import { PriorityBadge, StatusBadge, EscalationBadge, SentimentBadge, CategoryBadge } from '../components/common/Badges';
import { formatDateTime, formatDate, STATUSES, DEPARTMENTS } from '../utils/helpers';
import { getGrievance, updateStatus, addRemark, assignGrievance } from '../services/api';
import { PageLoader } from '../components/common/Loaders';

export default function AdminGrievanceReview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [grievance, setGrievance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remarkText, setRemarkText] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [newDept, setNewDept] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetch = async () => {
    try {
      const res = await getGrievance(id);
      setGrievance(res.data.grievance);
      setNewStatus(res.data.grievance.status);
      setNewDept(res.data.grievance.department);
    } catch { toast.error('Grievance not found'); navigate('/admin/grievances'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [id]);

  const handleStatusUpdate = async () => {
    if (!newStatus) return;
    setUpdating(true);
    try {
      await updateStatus(id, { status: newStatus, note: statusNote });
      toast.success('Status updated');
      setStatusNote('');
      fetch();
    } catch { toast.error('Failed to update status'); }
    finally { setUpdating(false); }
  };

  const handleRemark = async () => {
    if (!remarkText.trim()) return;
    setUpdating(true);
    try {
      await addRemark(id, { remark: remarkText });
      toast.success('Remark added');
      setRemarkText('');
      fetch();
    } catch { toast.error('Failed to add remark'); }
    finally { setUpdating(false); }
  };

  const handleAssign = async () => {
    setUpdating(true);
    try {
      await assignGrievance(id, { department: newDept });
      toast.success('Department updated');
      fetch();
    } catch { toast.error('Failed to update department'); }
    finally { setUpdating(false); }
  };

  if (loading) return <div className="flex min-h-screen"><AdminSidebar /><PageLoader /></div>;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Back */}
          <button onClick={() => navigate('/admin/grievances')} className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-6 text-sm font-medium">
            ← Back to All Grievances
          </button>

          {/* Header */}
          <div className="bg-gradient-to-br from-slate-800 to-indigo-900 rounded-2xl p-7 text-white mb-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="text-slate-300 text-sm mb-1">Complaint Review</div>
                <div className="text-2xl font-bold font-mono mb-2">{grievance.complaint_id}</div>
                <div className="text-xl font-semibold mb-3">{grievance.title}</div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={grievance.status} />
                  <EscalationBadge escalation={grievance.escalation} />
                  <PriorityBadge priority={grievance.priority} />
                </div>
              </div>
              <div className="text-right text-slate-300 text-sm">
                <div>Submitted by: <span className="text-white font-medium">{grievance.user_name}</span></div>
                <div>{grievance.user_email}</div>
                <div className="mt-2">{formatDate(grievance.created_at)}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Content */}
            <div className="lg:col-span-2 space-y-5">
              {/* Description */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="font-bold text-slate-800 mb-3">Complaint Description</h3>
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

              {/* Admin Actions */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="font-bold text-slate-800 mb-5">⚙️ Admin Actions</h3>
                
                {/* Status update */}
                <div className="mb-5 p-4 bg-slate-50 rounded-xl">
                  <div className="font-semibold text-slate-700 text-sm mb-3">Update Status</div>
                  <div className="grid grid-cols-1 gap-3">
                    <select className="input-field text-sm py-2.5" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <input type="text" placeholder="Note (optional)" className="input-field text-sm py-2.5"
                      value={statusNote} onChange={e => setStatusNote(e.target.value)} />
                    <button onClick={handleStatusUpdate} disabled={updating} className="btn-primary text-sm py-2.5">
                      {updating ? 'Updating...' : 'Update Status'}
                    </button>
                  </div>
                </div>

                {/* Department reassign */}
                <div className="mb-5 p-4 bg-slate-50 rounded-xl">
                  <div className="font-semibold text-slate-700 text-sm mb-3">Assign Department</div>
                  <div className="grid grid-cols-1 gap-3">
                    <select className="input-field text-sm py-2.5" value={newDept} onChange={e => setNewDept(e.target.value)}>
                      {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <button onClick={handleAssign} disabled={updating} className="btn-secondary text-sm py-2.5">
                      {updating ? 'Updating...' : 'Assign Department'}
                    </button>
                  </div>
                </div>

                {/* Add remark */}
                <div className="p-4 bg-slate-50 rounded-xl">
                  <div className="font-semibold text-slate-700 text-sm mb-3">Add Remark</div>
                  <textarea rows={3} placeholder="Enter your remarks or notes for this complaint..."
                    className="input-field text-sm resize-none mb-3"
                    value={remarkText} onChange={e => setRemarkText(e.target.value)} />
                  <button onClick={handleRemark} disabled={updating || !remarkText.trim()} className="btn-primary text-sm py-2.5 w-full">
                    {updating ? 'Adding...' : '💬 Add Remark'}
                  </button>
                </div>
              </div>

              {/* Remarks history */}
              {grievance.remarks?.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h3 className="font-bold text-slate-800 mb-5">Remarks History</h3>
                  <div className="space-y-3">
                    {grievance.remarks.map((r, i) => (
                      <div key={i} className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                        <p className="text-sm text-slate-700">{r.text}</p>
                        <p className="text-xs text-slate-400 mt-2">By {r.added_by} · {formatDateTime(r.created_at)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Status timeline */}
              {grievance.status_history?.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h3 className="font-bold text-slate-800 mb-5">Status Timeline</h3>
                  <div className="space-y-4">
                    {grievance.status_history.map((entry, i) => (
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
                          <p className="text-xs text-slate-400 mt-0.5">by {entry.updated_by}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right sidebar */}
            <div className="space-y-4">
              {/* AI Analysis */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="font-bold text-slate-800 mb-4 text-sm">🤖 AI Analysis</h3>
                <div className="space-y-3.5">
                  <div><div className="text-xs text-slate-400 mb-1">Category</div><CategoryBadge category={grievance.category} /></div>
                  <div><div className="text-xs text-slate-400 mb-1">Priority</div><PriorityBadge priority={grievance.priority} /></div>
                  <div><div className="text-xs text-slate-400 mb-1">Sentiment</div><SentimentBadge label={grievance.sentiment_label} score={grievance.sentiment_score} /></div>
                  <div><div className="text-xs text-slate-400 mb-1">Department</div><span className="text-sm font-semibold text-slate-700">{grievance.department}</span></div>
                  <div><div className="text-xs text-slate-400 mb-1">Est. Resolution</div><span className="text-sm font-semibold text-indigo-600">{grievance.estimated_resolution}</span></div>
                </div>
              </div>

              {/* Urgency keywords */}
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
                  <ul className="space-y-2">
                    {grievance.escalation_reasons.map((r, i) => (
                      <li key={i} className="text-xs text-orange-600 flex items-start gap-1.5"><span className="mt-0.5">•</span>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Similar complaint */}
              {grievance.is_similar && (
                <div className="bg-amber-50 rounded-2xl border border-amber-100 p-5">
                  <h3 className="font-bold text-amber-700 mb-2 text-sm">🔁 Similar Complaint</h3>
                  <p className="text-xs text-amber-600">Linked to: <code className="font-mono">{grievance.similar_to}</code></p>
                  <p className="text-xs text-amber-500 mt-1">Similarity: {(grievance.similarity_score * 100).toFixed(1)}%</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
