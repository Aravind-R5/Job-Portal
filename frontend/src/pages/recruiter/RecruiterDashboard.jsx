import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { analyticsService } from '../../services';
import StatsCard from '../../components/ui/StatsCard';
import { StatSkeleton } from '../../components/ui/Skeleton';
import {
    HiBriefcase,
    HiDocumentCheck,
    HiUserGroup,
    HiPlusCircle,
    HiCheckCircle,
    HiXCircle,
    HiClock,
    HiArrowRight,
} from 'react-icons/hi2';

export default function RecruiterDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await analyticsService.getRecruiterStats();
                setStats(data);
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
                <h1 className="font-display text-3xl font-extrabold text-surface-900 mb-6">Recruiter Dashboard</h1>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <StatSkeleton key={i} />
                    ))}
                </div>
            </div>
        );
    }

    const breakdown = stats?.status_breakdown || {};

    return (
        <div className="page-container">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary-600 font-semibold mb-1.5">
                        Recruiter Workspace
                    </p>
                    <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-surface-900">
                        Hiring <span className="text-primary-600">Overview</span>
                    </h1>
                    <p className="text-surface-600 text-sm mt-1">Manage your job postings and track applicants</p>
                </div>
                <Link to="/recruiter/post-job" className="btn-accent rounded-full self-start sm:self-auto">
                    <HiPlusCircle className="w-5 h-5" /> Post a Job
                </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatsCard icon={HiBriefcase} label="Total Jobs" value={stats?.total_jobs || 0} color="primary" />
                <StatsCard icon={HiDocumentCheck} label="Active Jobs" value={stats?.active_jobs || 0} color="emerald" />
                <StatsCard icon={HiUserGroup} label="Total Applications" value={stats?.total_applications || 0} color="accent" />
                <StatsCard icon={HiClock} label="Pending Review" value={breakdown.pending || 0} color="amber" />
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mb-8">
                <div className="glass-card p-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                        <HiClock className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-surface-600">Pending</p>
                        <p className="font-display text-xl font-bold text-surface-900">{breakdown.pending || 0}</p>
                    </div>
                </div>
                <div className="glass-card p-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                        <HiCheckCircle className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-surface-600">Accepted</p>
                        <p className="font-display text-xl font-bold text-surface-900">{breakdown.accepted || 0}</p>
                    </div>
                </div>
                <div className="glass-card p-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center">
                        <HiXCircle className="w-5 h-5 text-rose-600" />
                    </div>
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-surface-600">Rejected</p>
                        <p className="font-display text-xl font-bold text-surface-900">{breakdown.rejected || 0}</p>
                    </div>
                </div>
            </div>

            <div className="glass-card overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-surface-900">Recent Applications</h2>
                    <span className="font-mono text-[10px] uppercase text-surface-500">Live Queue</span>
                </div>
                {stats?.recent_applications?.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                        {stats.recent_applications.map((app) => (
                            <Link
                                key={app.id}
                                to={`/recruiter/jobs/${app.job__id || app.job_id}/applicants`}
                                className="px-6 py-4 flex items-center justify-between hover:bg-blue-50/50 transition-colors"
                            >
                                <div>
                                    <p className="font-semibold text-surface-900">
                                        {app.applicant__first_name} {app.applicant__last_name}
                                    </p>
                                    <p className="text-xs text-surface-600 mt-0.5">
                                        Applied for <span className="text-primary-600 font-semibold">{app.job__title}</span>
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span
                                        className={
                                            app.status === 'accepted'
                                                ? 'badge-success'
                                                : app.status === 'rejected'
                                                    ? 'badge-danger'
                                                    : 'badge-warning'
                                        }
                                    >
                                        {app.status}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-500 text-white text-xs font-semibold">
                                        View <HiArrowRight className="w-3.5 h-3.5" />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="px-6 py-10 text-center text-surface-600 text-sm">
                        No applications yet. Post a job to start receiving applicants.
                    </div>
                )}
            </div>
        </div>
    );
}
