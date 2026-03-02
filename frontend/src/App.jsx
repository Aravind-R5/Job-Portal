import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './utils/ProtectedRoute';
import Navbar from './components/ui/Navbar';
import Sidebar from './components/ui/Sidebar';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import JobBrowse from './pages/candidate/JobBrowse';
import JobDetail from './pages/candidate/JobDetail';
import MyApplications from './pages/candidate/MyApplications';
import CandidateProfile from './pages/candidate/CandidateProfile';
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import PostJob from './pages/recruiter/PostJob';
import ViewApplicants from './pages/recruiter/ViewApplicants';
import ManageCompanies from './pages/recruiter/ManageCompanies';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageJobs from './pages/admin/ManageJobs';

function DashboardLayout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex min-h-[calc(100vh-4rem)]">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <main className="flex-1 overflow-x-hidden">
                {children}
            </main>
        </div>
    );
}

function AppRoutes() {
    const { isAuthenticated } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();

    const isAuthPage = ['/login', '/register'].includes(location.pathname);
    const isLandingPage = location.pathname === '/';
    const showLayout = isAuthenticated && !isAuthPage && !isLandingPage;

    return (
        <div className="min-h-screen">
            {!isAuthPage && (
                <Navbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
            )}

            {showLayout ? (
                <div className="flex min-h-[calc(100vh-4rem)]">
                    <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
                    <main className="flex-1 overflow-x-hidden">
                        <Routes>
                            {/* Candidate */}
                            <Route path="/jobs" element={<JobBrowse />} />
                            <Route path="/jobs/:id" element={<JobDetail />} />
                            <Route path="/applications" element={
                                <ProtectedRoute roles={['candidate']}><MyApplications /></ProtectedRoute>
                            } />
                            <Route path="/profile" element={
                                <ProtectedRoute roles={['candidate']}><CandidateProfile /></ProtectedRoute>
                            } />

                            {/* Recruiter */}
                            <Route path="/recruiter" element={
                                <ProtectedRoute roles={['recruiter']}><RecruiterDashboard /></ProtectedRoute>
                            } />
                            <Route path="/recruiter/post-job" element={
                                <ProtectedRoute roles={['recruiter']}><PostJob /></ProtectedRoute>
                            } />
                            <Route path="/recruiter/jobs/:jobId/applicants" element={
                                <ProtectedRoute roles={['recruiter']}><ViewApplicants /></ProtectedRoute>
                            } />
                            <Route path="/recruiter/companies" element={
                                <ProtectedRoute roles={['recruiter']}><ManageCompanies /></ProtectedRoute>
                            } />

                            {/* Admin */}
                            <Route path="/admin" element={
                                <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>
                            } />
                            <Route path="/admin/users" element={
                                <ProtectedRoute roles={['admin']}><ManageUsers /></ProtectedRoute>
                            } />
                            <Route path="/admin/jobs" element={
                                <ProtectedRoute roles={['admin']}><ManageJobs /></ProtectedRoute>
                            } />

                            <Route path="/" element={<LandingPage />} />
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </main>
                </div>
            ) : (
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/jobs" element={<JobBrowse />} />
                    <Route path="/jobs/:id" element={<JobDetail />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            )}
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 3000,
                        style: {
                            borderRadius: '12px',
                            background: '#1e293b',
                            color: '#f1f5f9',
                            fontSize: '14px',
                            padding: '12px 16px',
                        },
                        success: {
                            iconTheme: {
                                primary: '#10b981',
                                secondary: '#f1f5f9',
                            },
                        },
                        error: {
                            iconTheme: {
                                primary: '#ef4444',
                                secondary: '#f1f5f9',
                            },
                        },
                    }}
                />
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}
