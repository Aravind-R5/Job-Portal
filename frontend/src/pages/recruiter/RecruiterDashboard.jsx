import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatsCard from '../../components/ui/StatsCard';
import { StatSkeleton } from '../../components/ui/Skeleton';
import {
    HiBriefcase, HiDocumentCheck, HiUserGroup,
    HiPlusCircle, HiCheckCircle, HiXCircle, HiClock,
    HiArrowRight,
} from 'react-icons/hi2';

export default function RecruiterDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/analytics/recruiter/');
                setStats(res.data);
            } catch (err) {
                console.error('Failed to fetch stats:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="page-container">
                <h1 className="text-3xl font-extrabold mb-6">Recruiter Dashboard</h1>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)}
                </div>
            </div>
        );
    }

    const breakdown = stats?.status_breakdown || {};

    return (
        <div className="page-container">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold">
                        Recruiter <span className="gradient-text">Dashboard</span>
                    </h1>
                    <p className="text-surface-500 dark:text-surface-400 mt-1">Manage your listings and track applicants</p>
                </div>
                <Link to="/recruiter/post-job" className="btn-primary">
                    <HiPlusCircle className="w-5 h-5" /> Post a Job
                </Link>
            </div>

            {/* Stats */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatsCard icon={HiBriefcase} label="Total Jobs" value={stats?.total_jobs || 0} color="primary" />
                <StatsCard icon={HiDocumentCheck} label="Active Jobs" value={stats?.active_jobs || 0} color="emerald" />
                <StatsCard icon={HiUserGroup} label="Total Applications" value={stats?.total_applications || 0} color="accent" />
                <StatsCard icon={HiClock} label="Pending Review" value={breakdown.pending || 0} color="amber" />
            </div>

            {/* Status breakdown */}
            <div className="grid sm:grid-cols-3 gap-4 mb-8">
                <div className="glass-card p-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                        <HiClock className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                        <p className="text-sm text-surface-500">Pending</p>
                        <p className="text-xl font-bold">{breakdown.pending || 0}</p>
                    </div>
                </div>
                <div className="glass-card p-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                        <HiCheckCircle className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                        <p className="text-sm text-surface-500">Accepted</p>
                        <p className="text-xl font-bold">{breakdown.accepted || 0}</p>
                    </div>
                </div>
                <div className="glass-card p-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                        <HiXCircle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                        <p className="text-sm text-surface-500">Rejected</p>
                        <p className="text-xl font-bold">{breakdown.rejected || 0}</p>
                    </div>
                </div>
            </div>

            {/* Recent Applications */}
            <div className="glass-card overflow-hidden">
                <div className="px-6 py-4 border-b border-surface-200 dark:border-surface-700">
                    <h2 className="text-lg font-bold">Recent Applications</h2>
                </div>
                {stats?.recent_applications?.length > 0 ? (
                    <div className="divide-y divide-surface-100 dark:divide-surface-800">
                        {stats.recent_applications.map((app) => (
                            <Link
                                key={app.id}
                                to={`/recruiter/jobs/${app.job__id || app.job_id}/applicants`}
                                className="px-6 py-4 flex items-center justify-between hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors cursor-pointer"
                            >
                                <div>
                                    <p className="font-semibold">
                                        {app.applicant__first_name} {app.applicant__last_name}
                                    </p>
                                    <p className="text-sm text-surface-500">
                                        Applied for <span className="font-medium">{app.job__title}</span>
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`badge ${app.status === 'accepted' ? 'badge-success'
                                        : app.status === 'rejected' ? 'badge-danger'
                                            : 'badge-warning'
                                        }`}>
                                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white rounded-full bg-gradient-to-r from-primary-500 to-accent-500 shadow-md shadow-primary-500/20 hover:shadow-lg hover:shadow-primary-500/30 hover:scale-105 active:scale-95 transition-all duration-200">
                                        View <HiArrowRight className="w-3.5 h-3.5" />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="px-6 py-8 text-center text-surface-500">
                        No applications yet. Post a job to start receiving applications.
                    </div>
                )}
            </div>
        </div>
    );
}
