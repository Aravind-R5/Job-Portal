import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SpatialProvider } from './context/SpatialContext';
import ProtectedRoute from './utils/ProtectedRoute';
import Navbar from './components/ui/Navbar';
import IsometricStudio3D from './components/three/IsometricStudio3D';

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
import SpatialJobPortal from './pages/SpatialJobPortal';

function AppRoutes() {
    return (
        <div className="relative min-h-screen">
            {/* Persistent Full-Viewport Daylight Isometric 3D Diorama */}
            <IsometricStudio3D />

            {/* Floating Daylight Glass Header */}
            <Navbar />

            {/* Foreground Pages */}
            <main className="relative z-10">
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/3d-preview" element={<SpatialJobPortal />} />

                    {/* Candidate & Public Job Routes */}
                    <Route path="/jobs" element={<JobBrowse />} />
                    <Route path="/jobs/:id" element={<JobDetail />} />
                    <Route
                        path="/applications"
                        element={
                            <ProtectedRoute roles={['candidate']}>
                                <MyApplications />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute roles={['candidate']}>
                                <CandidateProfile />
                            </ProtectedRoute>
                        }
                    />

                    {/* Recruiter Routes */}
                    <Route
                        path="/recruiter"
                        element={
                            <ProtectedRoute roles={['recruiter']}>
                                <RecruiterDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/recruiter/post-job"
                        element={
                            <ProtectedRoute roles={['recruiter']}>
                                <PostJob />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/recruiter/jobs/:jobId/applicants"
                        element={
                            <ProtectedRoute roles={['recruiter']}>
                                <ViewApplicants />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/recruiter/companies"
                        element={
                            <ProtectedRoute roles={['recruiter']}>
                                <ManageCompanies />
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Routes */}
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/users"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <ManageUsers />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/jobs"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <ManageJobs />
                            </ProtectedRoute>
                        }
                    />

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <SpatialProvider>
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            duration: 3000,
                            style: {
                                borderRadius: '12px',
                                background: '#ffffff',
                                color: '#0f172a',
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 10px 30px rgba(15, 23, 42, 0.1)',
                                fontSize: '13px',
                                padding: '12px 16px',
                            },
                            success: {
                                iconTheme: {
                                    primary: '#10b981',
                                    secondary: '#ffffff',
                                },
                            },
                            error: {
                                iconTheme: {
                                    primary: '#ef4444',
                                    secondary: '#ffffff',
                                },
                            },
                        }}
                    />
                    <AppRoutes />
                </SpatialProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}
