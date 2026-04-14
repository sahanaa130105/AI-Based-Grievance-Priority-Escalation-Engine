import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { submitGrievance } from '../services/api';
import { PriorityBadge, StatusBadge, EscalationBadge, SentimentBadge, CategoryBadge } from '../components/common/Badges';
import { formatDateTime } from '../utils/helpers';

export default function SubmitGrievance() {
  const [form, setForm] = useState({ title: '', description: '' });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.description.length < 20) { toast.error('Description must be at least 20 characters'); return; }
    setLoading(true);
    setResult(null);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      if (file) fd.append('attachment', file);

      const res = await submitGrievance(fd);
      setResult(res.data);
      toast.success('Grievance submitted successfully!');
      setForm({ title: '', description: '' });
      setFile(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  const grievance = result?.grievance;
  const prediction = result?.prediction;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Submit a Grievance</h1>
          <p className="text-slate-500">Describe your issue in natural language — our AI will handle the rest.</p>
        </div>

        {/* Similar warning */}
        <AnimatePresence>
          {result?.similar_warning && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <div className="font-semibold text-amber-800">Duplicate Detected</div>
                <div className="text-amber-700 text-sm">{result.similar_warning}</div>
                {grievance?.similar_to && <div className="text-amber-600 text-xs mt-1">Similar to: {grievance.similar_to} (score: {(grievance.similarity_score * 100).toFixed(1)}%)</div>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form */}
          <div className="bg-white rounded-2xl shadow-sm shadow-slate-100 border border-slate-100 p-8">
            <h2 className="font-bold text-slate-800 text-lg mb-6 flex items-center gap-2">
              <span className="text-2xl">✍️</span> Complaint Details
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Complaint Title *</label>
                <input type="text" required value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                  className="input-field" placeholder="Brief summary of your issue" maxLength={200} />
                <p className="text-xs text-slate-400 mt-1">{form.title.length}/200 characters</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Detailed Description *</label>
                <textarea rows={7} required value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  className="input-field resize-none" placeholder="Describe your grievance in detail. Include what happened, when, where, and what you expect to be done. Our AI will automatically classify and prioritize based on your description." />
                <p className="text-xs text-slate-400 mt-1">{form.description.length} characters (min. 20)</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Attach Evidence (optional)</label>
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-indigo-300 transition-colors cursor-pointer"
                  onClick={() => document.getElementById('file-input').click()}>
                  <input id="file-input" type="file" className="hidden" accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                    onChange={e => setFile(e.target.files[0])} />
                  {file ? (
                    <div className="flex items-center justify-center gap-2 text-indigo-600">
                      <span>📎</span>
                      <span className="text-sm font-medium">{file.name}</span>
                      <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }} className="text-red-400 hover:text-red-600 ml-2 text-xs">✕</button>
                    </div>
                  ) : (
                    <>
                      <div className="text-3xl mb-2">📁</div>
                      <p className="text-sm text-slate-500">Click to upload image, PDF or document</p>
                      <p className="text-xs text-slate-400 mt-1">Max size: 16MB</p>
                    </>
                  )}
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-base">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Analyzing with AI...
                  </span>
                ) : '🚀 Submit & Analyze'}
              </button>
            </form>
          </div>

          {/* AI Result Panel */}
          <div>
            {loading && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 text-center">
                <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
                <h3 className="font-bold text-slate-700 mb-2">AI Analysis in Progress</h3>
                <div className="space-y-2 text-sm text-slate-500">
                  <p>🔤 Preprocessing text...</p>
                  <p>📊 Extracting TF-IDF features...</p>
                  <p>🤖 Running ML classifiers...</p>
                  <p>💬 Analyzing sentiment...</p>
                  <p>🔍 Checking for duplicates...</p>
                </div>
              </div>
            )}

            {result && grievance && !loading && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                {/* Complaint ID */}
                <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 text-white">
                  <div className="text-indigo-200 text-sm mb-1">Complaint ID</div>
                  <div className="text-2xl font-bold font-mono">{grievance.complaint_id}</div>
                  <div className="text-indigo-200 text-xs mt-1">{formatDateTime(grievance.created_at)}</div>
                  <div className="mt-3 text-sm text-indigo-100">Save this ID to track your complaint</div>
                </div>

                {/* AI Predictions */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <span>🤖</span> AI Prediction Results
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-slate-50">
                      <span className="text-sm text-slate-500">Category</span>
                      <CategoryBadge category={grievance.category} />
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-50">
                      <span className="text-sm text-slate-500">Priority</span>
                      <PriorityBadge priority={grievance.priority} />
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-50">
                      <span className="text-sm text-slate-500">Escalation</span>
                      <EscalationBadge escalation={grievance.escalation} />
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-50">
                      <span className="text-sm text-slate-500">Status</span>
                      <StatusBadge status={grievance.status} />
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-50">
                      <span className="text-sm text-slate-500">Department</span>
                      <span className="text-sm font-semibold text-slate-700">{grievance.department}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-50">
                      <span className="text-sm text-slate-500">Est. Resolution</span>
                      <span className="text-sm font-semibold text-indigo-600">{grievance.estimated_resolution}</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-sm text-slate-500">Sentiment</span>
                      <SentimentBadge label={grievance.sentiment_label} score={grievance.sentiment_score} />
                    </div>
                  </div>
                </div>

                {/* Explainability */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <span>🔍</span> Explainability Panel
                  </h3>
                  
                  {grievance.urgency_keywords?.length > 0 && (
                    <div className="mb-3">
                      <div className="text-xs font-semibold text-slate-500 uppercase mb-2">Urgency Keywords Detected</div>
                      <div className="flex flex-wrap gap-1.5">
                        {grievance.urgency_keywords.map(kw => (
                          <span key={kw} className="px-2 py-1 bg-red-50 text-red-600 text-xs rounded-lg border border-red-100 font-medium">{kw}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {grievance.escalation === 'Yes' && grievance.escalation_reasons?.length > 0 && (
                    <div className="mb-3">
                      <div className="text-xs font-semibold text-slate-500 uppercase mb-2">Why Escalated</div>
                      <ul className="space-y-1">
                        {grievance.escalation_reasons.map((r, i) => (
                          <li key={i} className="text-xs text-red-600 flex items-start gap-1.5">
                            <span className="text-red-400 mt-0.5">•</span>{r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="text-xs text-slate-500">
                    <span className="font-semibold">Department routing: </span>
                    {grievance.category} → {grievance.department}
                  </div>
                </div>
              </motion.div>
            )}

            {!result && !loading && (
              <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-10 text-center">
                <div className="text-5xl mb-4">🤖</div>
                <h3 className="font-bold text-slate-600 mb-2">AI Analysis Panel</h3>
                <p className="text-slate-400 text-sm">Submit your grievance to see real-time AI predictions here.</p>
                <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-left">
                  {['Category classification', 'Priority prediction', 'Escalation detection', 'Sentiment analysis', 'Department routing', 'Duplicate detection'].map(f => (
                    <div key={f} className="flex items-center gap-2 text-slate-400">
                      <span className="w-4 h-4 rounded-full border-2 border-slate-200 flex-shrink-0"></span>
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
