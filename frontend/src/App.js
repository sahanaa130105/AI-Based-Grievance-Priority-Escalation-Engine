import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './utils/AuthContext';
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute';
import Navbar from './components/common/Navbar';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import { Login, Register, AdminLogin } from './pages/Auth';
import SubmitGrievance from './pages/SubmitGrievance';
import MyComplaints from './pages/MyComplaints';
import ComplaintDetails from './pages/ComplaintDetails';
import TrackComplaint from './pages/TrackComplaint';
import AdminDashboard from './pages/AdminDashboard';
import AdminGrievances from './pages/AdminGrievances';
import AdminGrievanceReview from './pages/AdminGrievanceReview';
import { AdminEscalated, AdminAnalytics } from './pages/AdminExtra';

function UserLayout({ children }) {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-slate-50">{children}</div>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { borderRadius: '12px', fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '14px' },
            success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
          }}
        />
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<UserLayout><Home /></UserLayout>} />
          <Route path="/about" element={<UserLayout><About /></UserLayout>} />
          <Route path="/track" element={<UserLayout><TrackComplaint /></UserLayout>} />

          {/* Auth routes */}
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/admin/login" element={<PublicRoute><AdminLogin /></PublicRoute>} />

          {/* User protected routes */}
          <Route path="/dashboard" element={<ProtectedRoute><UserLayout><MyComplaints /></UserLayout></ProtectedRoute>} />
          <Route path="/submit" element={<ProtectedRoute><UserLayout><SubmitGrievance /></UserLayout></ProtectedRoute>} />
          <Route path="/complaint/:id" element={<ProtectedRoute><UserLayout><ComplaintDetails /></UserLayout></ProtectedRoute>} />

          {/* Admin protected routes */}
          <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/grievances" element={<ProtectedRoute adminOnly><AdminGrievances /></ProtectedRoute>} />
          <Route path="/admin/grievance/:id" element={<ProtectedRoute adminOnly><AdminGrievanceReview /></ProtectedRoute>} />
          <Route path="/admin/escalated" element={<ProtectedRoute adminOnly><AdminEscalated /></ProtectedRoute>} />
          <Route path="/admin/analytics" element={<ProtectedRoute adminOnly><AdminAnalytics /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
