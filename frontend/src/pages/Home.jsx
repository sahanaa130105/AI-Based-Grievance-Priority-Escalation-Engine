import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../utils/AuthContext';

const FEATURES = [
  { icon: '🧠', title: 'AI-Powered Classification', desc: 'NLP automatically categorizes your complaint with 90%+ accuracy using TF-IDF and machine learning.' },
  { icon: '⚡', title: 'Smart Priority Detection', desc: 'ML models detect Low, Medium, High, and Critical priority levels instantly.' },
  { icon: '🚨', title: 'Auto Escalation Engine', desc: 'Hybrid AI + rule-based system detects urgency and escalates critical issues automatically.' },
  { icon: '🔁', title: 'Duplicate Detection', desc: 'Cosine similarity analysis prevents repeated grievances from clogging the system.' },
  { icon: '💬', title: 'Sentiment Analysis', desc: 'VADER & TextBlob ensemble measures sentiment to detect emotional urgency in complaints.' },
  { icon: '📊', title: 'Analytics Dashboard', desc: 'Real-time charts and insights for administrators to monitor trends and resolution rates.' },
];

const STATS = [
  { value: '10+', label: 'Complaint Categories' },
  { value: '4', label: 'Priority Levels' },
  { value: '95%', label: 'Classification Accuracy' },
  { value: '<1s', label: 'AI Prediction Time' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white overflow-hidden">
        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-indigo-600/20 blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-violet-600/20 blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="text-center max-w-4xl mx-auto">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-sm font-medium mb-8">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
              AI-Powered Grievance Management System
            </motion.div>

            <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
              Intelligent Grievance
              <span className="block bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                Priority & Escalation Engine
              </span>
            </h1>

            <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto leading-relaxed">
              Submit complaints in natural language. Our NLP engine instantly classifies, prioritizes, and escalates using Machine Learning — ensuring every grievance gets the right attention.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {user ? (
                <>
                  <Link to="/submit" className="btn-primary text-base px-8 py-4 shadow-xl shadow-indigo-900/50">
                    Submit a Grievance →
                  </Link>
                  <Link to="/dashboard" className="btn-secondary text-base px-8 py-4 bg-white/10 border-white/20 text-white hover:bg-white/20">
                    My Complaints
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn-primary text-base px-8 py-4 shadow-xl shadow-indigo-900/50">
                    Get Started Free →
                  </Link>
                  <Link to="/track" className="btn-secondary text-base px-8 py-4 bg-white/10 border-white/20 text-white hover:bg-white/20">
                    Track Complaint
                  </Link>
                </>
              )}
            </div>
          </motion.div>

          {/* Stats bar */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-extrabold text-white">{s.value}</div>
                <div className="text-sm text-indigo-300 mt-1">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-800 mb-4">NLP Intelligence at Every Step</h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">Every complaint passes through a full NLP pipeline before human review.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }} viewport={{ once: true }}
                className="p-6 rounded-2xl border border-slate-100 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-50 transition-all">
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="font-bold text-slate-800 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-800 mb-4">How the NLP Pipeline Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
            {[
              { step: '1', label: 'Submit', desc: 'Write complaint in natural language', icon: '✍️' },
              { step: '→', label: '', desc: '', icon: '' },
              { step: '2', label: 'Preprocess', desc: 'Tokenize, lemmatize, remove stopwords', icon: '⚙️' },
              { step: '→', label: '', desc: '', icon: '' },
              { step: '3', label: 'TF-IDF', desc: 'Extract features from text', icon: '🔢' },
            ].map((item, i) => (
              item.step === '→'
                ? <div key={i} className="text-2xl text-indigo-300 text-center hidden md:block">→</div>
                : (
                  <motion.div key={item.step} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: i * 0.15 }} viewport={{ once: true }}
                    className="bg-white rounded-2xl p-6 text-center border border-slate-100">
                    <div className="text-3xl mb-3">{item.icon}</div>
                    <div className="w-8 h-8 rounded-full bg-indigo-600 text-white text-sm font-bold flex items-center justify-center mx-auto mb-3">{item.step}</div>
                    <div className="font-semibold text-slate-800 mb-1">{item.label}</div>
                    <div className="text-xs text-slate-500">{item.desc}</div>
                  </motion.div>
                )
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center mt-4">
            {[
              { step: '4', label: 'ML Classify', desc: 'Category, Priority, Escalation', icon: '🤖' },
              { step: '→', label: '', desc: '', icon: '' },
              { step: '5', label: 'Sentiment', desc: 'VADER + TextBlob analysis', icon: '💬' },
              { step: '→', label: '', desc: '', icon: '' },
              { step: '6', label: 'Results', desc: 'Full prediction + department routing', icon: '✅' },
            ].map((item, i) => (
              item.step === '→'
                ? <div key={i} className="text-2xl text-indigo-300 text-center hidden md:block">→</div>
                : (
                  <motion.div key={item.step} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: i * 0.15 }} viewport={{ once: true }}
                    className="bg-white rounded-2xl p-6 text-center border border-slate-100">
                    <div className="text-3xl mb-3">{item.icon}</div>
                    <div className="w-8 h-8 rounded-full bg-violet-600 text-white text-sm font-bold flex items-center justify-center mx-auto mb-3">{item.step}</div>
                    <div className="font-semibold text-slate-800 mb-1">{item.label}</div>
                    <div className="text-xs text-slate-500">{item.desc}</div>
                  </motion.div>
                )
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-indigo-600 to-violet-700 text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to submit your grievance?</h2>
          <p className="text-indigo-200 mb-8">Get AI-powered analysis in under a second.</p>
          <Link to={user ? '/submit' : '/register'} className="inline-flex items-center gap-2 px-8 py-4 bg-white text-indigo-700 font-bold rounded-xl hover:bg-indigo-50 transition-colors shadow-xl">
            {user ? 'Submit Grievance →' : 'Create Free Account →'}
          </Link>
        </div>
      </section>
    </div>
  );
}
