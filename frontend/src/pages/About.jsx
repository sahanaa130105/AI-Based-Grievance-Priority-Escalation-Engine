import React from 'react';
import { motion } from 'framer-motion';

const NLP_STEPS = [
  { icon: '🔤', title: 'Lowercase Conversion', desc: 'All text converted to lowercase for uniformity.' },
  { icon: '🚫', title: 'Punctuation Removal', desc: 'Special characters and punctuation stripped using regex.' },
  { icon: '✂️', title: 'Tokenization', desc: 'Text split into individual tokens using NLTK word_tokenize.' },
  { icon: '🧹', title: 'Stopword Removal', desc: 'Common English stopwords removed using NLTK stopwords corpus.' },
  { icon: '🌿', title: 'Lemmatization', desc: 'Tokens reduced to base form using WordNetLemmatizer.' },
  { icon: '📊', title: 'TF-IDF Vectorization', desc: 'Text converted to numerical feature vectors (5000 features, bigrams).' },
  { icon: '🤖', title: 'ML Classification', desc: 'Logistic Regression, Random Forest, Naive Bayes trained on labeled data.' },
  { icon: '💬', title: 'Sentiment Analysis', desc: 'VADER (70%) + TextBlob (30%) ensemble for accurate sentiment scoring.' },
  { icon: '🔁', title: 'Cosine Similarity', desc: 'Duplicate detection using TF-IDF cosine similarity with 0.65 threshold.' },
];

const TECH = [
  { category: 'Frontend', items: ['React.js 18', 'Tailwind CSS', 'Framer Motion', 'Recharts', 'React Router DOM', 'Axios'] },
  { category: 'Backend', items: ['Python Flask', 'Flask-CORS', 'PyMongo', 'JWT Auth', 'Bcrypt', 'Werkzeug'] },
  { category: 'NLP / ML', items: ['NLTK', 'Scikit-learn', 'TextBlob', 'VADER', 'TF-IDF Vectorizer', 'Logistic Regression / Random Forest / Naive Bayes'] },
  { category: 'Database', items: ['MongoDB', 'PyMongo', 'GridFS (attachments)'] },
];

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-14">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium mb-6 border border-indigo-100">
          🧠 AI-Powered Grievance Management
        </div>
        <h1 className="text-4xl font-extrabold text-slate-800 mb-4">About This Project</h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
          A full-stack NLP application that uses Machine Learning to automatically classify, prioritize, and escalate grievances — making complaint management intelligent.
        </p>
      </motion.div>

      {/* NLP Pipeline */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold text-slate-800 mb-2 text-center">NLP Processing Pipeline</h2>
        <p className="text-slate-500 text-center mb-8">Every grievance passes through these stages before human review</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {NLP_STEPS.map((step, i) => (
            <motion.div key={step.title} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }} viewport={{ once: true }}
              className="bg-white rounded-xl p-5 border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{step.icon}</span>
                <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center">{i+1}</div>
              </div>
              <div className="font-semibold text-slate-800 text-sm mb-1">{step.title}</div>
              <div className="text-xs text-slate-500">{step.desc}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Escalation Logic */}
      <section className="mb-16 bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl p-8 border border-red-100">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">⚡ Escalation Logic</h2>
        <p className="text-slate-600 mb-6">Hybrid AI + rule-based escalation engine triggers on any of these conditions:</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            '🔴 Priority is High or Critical (ML predicted)',
            '⚠️ Urgency keywords detected (urgent, emergency, dangerous...)',
            '🛡️ Safety-related language detected (assault, harassment, fire...)',
            '😠 Strongly negative sentiment score (≤ -0.5)',
            '🔁 Repeated/unresolved issue mentioned',
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3 bg-white rounded-xl p-4 border border-red-100">
              <span className="text-sm">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold text-slate-800 mb-8 text-center">Technology Stack</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {TECH.map((group) => (
            <div key={group.category} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wide text-indigo-600">{group.category}</h3>
              <div className="flex flex-wrap gap-2">
                {group.items.map(item => (
                  <span key={item} className="px-3 py-1.5 bg-slate-50 border border-slate-100 text-slate-700 text-xs rounded-lg font-medium">{item}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section>
        <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">Complaint Categories & Department Routing</h2>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead><tr className="bg-slate-50 border-b border-slate-100">
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase">Category</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase">Assigned Department</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-50">
              {[['🎓 Academic','Academic Cell'],['🏠 Hostel','Hostel Office'],['💻 Technical','IT Support'],['🏗️ Infrastructure','Maintenance'],['💰 Finance','Accounts'],['🛡️ Safety','Safety/Security Team'],['📝 Examination','Exam Cell'],['📋 Administration','Admin Office'],['🚌 Transport','Transport Office'],['👥 HR','HR Department']].map(([cat, dept]) => (
                <tr key={cat} className="hover:bg-slate-50">
                  <td className="px-6 py-3 text-sm font-medium text-slate-700">{cat}</td>
                  <td className="px-6 py-3 text-sm text-slate-500">{dept}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
