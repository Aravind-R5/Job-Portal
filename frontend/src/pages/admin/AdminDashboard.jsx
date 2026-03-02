import { useState, useEffect } from 'react';
import api from '../../api/axios';
import StatsCard from '../../components/ui/StatsCard';
import { StatSkeleton } from '../../components/ui/Skeleton';
import {
    HiUserGroup, HiBriefcase, HiDocumentCheck,
    HiBuildingOffice2, HiChartBar, HiCheckCircle,
} from 'react-icons/hi2';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';

const PIE_COLORS = ['#2563eb', '#7c3aed', '#10b981', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/analytics/dashboard/');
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
                <h1 className="text-3xl font-extrabold mb-6">Admin Dashboard</h1>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)}
                </div>
            </div>
        );
    }

    const statusData = Object.entries(stats?.status_breakdown || {}).map(([key, value]) => ({
        name: key.charAt(0).toUpperCase() + key.slice(1),
        value,
    }));

    const monthlyJobsData = (stats?.monthly_jobs || [])
        .reverse()
        .map((item) => ({
            month: new Date(item.month).toLocaleString('default', { month: 'short' }),
            Jobs: item.count,
        }));

    return (
        <div className="page-container">
            <h1 className="text-3xl font-extrabold mb-2">
                Platform <span className="gradient-text">Analytics</span>
            </h1>
            <p className="text-surface-500 dark:text-surface-400 mb-8">Overview of all platform activity</p>

            {/* Stats Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatsCard icon={HiUserGroup} label="Total Users" value={stats?.total_users || 0} color="primary" />
                <StatsCard icon={HiBriefcase} label="Active Jobs" value={stats?.active_jobs || 0} color="emerald" />
                <StatsCard icon={HiDocumentCheck} label="Applications" value={stats?.total_applications || 0} color="accent" />
                <StatsCard icon={HiBuildingOffice2} label="Companies" value={stats?.total_companies || 0} color="amber" />
            </div>

            {/* User Breakdown */}
            <div className="grid sm:grid-cols-3 gap-4 mb-8">
                <div className="glass-card p-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                        <HiUserGroup className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                        <p className="text-sm text-surface-500">Candidates</p>
                        <p className="text-xl font-bold">{stats?.total_candidates || 0}</p>
                    </div>
                </div>
                <div className="glass-card p-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent-100 dark:bg-accent-900/30 flex items-center justify-center">
                        <HiBuildingOffice2 className="w-5 h-5 text-accent-600" />
                    </div>
                    <div>
                        <p className="text-sm text-surface-500">Recruiters</p>
                        <p className="text-xl font-bold">{stats?.total_recruiters || 0}</p>
                    </div>
                </div>
                <div className="glass-card p-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                        <HiChartBar className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                        <p className="text-sm text-surface-500">Total Jobs</p>
                        <p className="text-xl font-bold">{stats?.total_jobs || 0}</p>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
                {/* Monthly Jobs Chart */}
                <div className="glass-card p-6">
                    <h3 className="font-bold mb-4">Monthly Job Postings</h3>
                    {monthlyJobsData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={monthlyJobsData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                                <YAxis tick={{ fontSize: 12 }} />
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }} />
                                <Bar dataKey="Jobs" fill="#6366f1" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-center text-surface-400 py-12">No data yet</p>
                    )}
                </div>

                {/* Application Status Pie */}
                <div className="glass-card p-6">
                    <h3 className="font-bold mb-4">Application Status</h3>
                    {statusData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    cx="50%" cy="50%"
                                    innerRadius={60} outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {statusData.map((_, i) => (
                                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-center text-surface-400 py-12">No data yet</p>
                    )}
                </div>
            </div>

            {/* Top Companies */}
            <div className="glass-card overflow-hidden">
                <div className="px-6 py-4 border-b border-surface-200 dark:border-surface-700">
                    <h3 className="font-bold">Top Companies by Job Count</h3>
                </div>
                {stats?.top_companies?.length > 0 ? (
                    <div className="divide-y divide-surface-100 dark:divide-surface-800">
                        {stats.top_companies.map((company, i) => (
                            <div key={i} className="px-6 py-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-sm font-bold text-primary-600">
                                        #{i + 1}
                                    </span>
                                    <span className="font-medium">{company.name}</span>
                                </div>
                                <span className="badge-primary">{company.job_count} jobs</span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="px-6 py-8 text-center text-surface-500">No companies yet</div>
                )}
            </div>
        </div>
    );
}
