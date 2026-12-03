import { useState, useEffect } from 'react';
import { analyticsService } from '../../services';
import StatsCard from '../../components/ui/StatsCard';
import { StatSkeleton } from '../../components/ui/Skeleton';
import {
    HiUserGroup,
    HiBriefcase,
    HiDocumentCheck,
    HiBuildingOffice2,
    HiChartBar,
} from 'react-icons/hi2';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
} from 'recharts';

const PIE_COLORS = ['#2563eb', '#ef4444', '#10b981', '#f59e0b', '#0ea5e9'];

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await analyticsService.getAdminDashboardStats();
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
                <h1 className="font-display text-3xl font-extrabold text-surface-900 mb-6">Admin Analytics</h1>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <StatSkeleton key={i} />
                    ))}
                </div>
            </div>
        );
    }

    const statusData = Object.entries(stats?.status_breakdown || {}).map(([key, value]) => ({
        name: key.charAt(0).toUpperCase() + key.slice(1),
        value,
    }));

    const monthlyJobsData = (stats?.monthly_jobs || [])
        .slice()
        .reverse()
        .map((item) => ({
            month: new Date(item.month).toLocaleString('default', { month: 'short' }),
            Jobs: item.count,
        }));

    return (
        <div className="page-container">
            <div className="mb-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary-600 font-semibold mb-1.5">
                    Admin Console
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-surface-900">
                    Platform <span className="text-primary-600">Analytics</span>
                </h1>
                <p className="text-surface-600 text-sm mt-1">Overview of all users, jobs, and application metrics</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatsCard icon={HiUserGroup} label="Total Users" value={stats?.total_users || 0} color="primary" />
                <StatsCard icon={HiBriefcase} label="Active Jobs" value={stats?.active_jobs || 0} color="emerald" />
                <StatsCard icon={HiDocumentCheck} label="Applications" value={stats?.total_applications || 0} color="accent" />
                <StatsCard icon={HiBuildingOffice2} label="Companies" value={stats?.total_companies || 0} color="amber" />
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mb-8">
                <div className="glass-card p-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center">
                        <HiUserGroup className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-surface-600">Candidates</p>
                        <p className="font-display text-xl font-bold text-surface-900">{stats?.total_candidates || 0}</p>
                    </div>
                </div>
                <div className="glass-card p-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center">
                        <HiBuildingOffice2 className="w-5 h-5 text-accent-600" />
                    </div>
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-surface-600">Recruiters</p>
                        <p className="font-display text-xl font-bold text-surface-900">{stats?.total_recruiters || 0}</p>
                    </div>
                </div>
                <div className="glass-card p-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                        <HiChartBar className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-surface-600">Total Jobs</p>
                        <p className="font-display text-xl font-bold text-surface-900">{stats?.total_jobs || 0}</p>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 mb-8">
                <div className="glass-card p-6">
                    <h3 className="font-display font-bold text-surface-900 mb-4">Monthly Job Postings</h3>
                    {monthlyJobsData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={monthlyJobsData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
                                <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '12px',
                                        backgroundColor: '#ffffff',
                                        border: '1px solid #e2e8f0',
                                        color: '#0f172a',
                                    }}
                                />
                                <Bar dataKey="Jobs" fill="#2563eb" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-center text-surface-500 py-12 text-sm">No data yet</p>
                    )}
                </div>

                <div className="glass-card p-6">
                    <h3 className="font-display font-bold text-surface-900 mb-4">Application Status</h3>
                    {statusData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {statusData.map((_, i) => (
                                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '12px',
                                        backgroundColor: '#ffffff',
                                        border: '1px solid #e2e8f0',
                                        color: '#0f172a',
                                    }}
                                />
                                <Legend wrapperStyle={{ fontSize: '12px', color: '#475569' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-center text-surface-500 py-12 text-sm">No data yet</p>
                    )}
                </div>
            </div>

            <div className="glass-card overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                    <h3 className="font-display font-bold text-surface-900">Top Companies by Job Count</h3>
                </div>
                {stats?.top_companies?.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                        {stats.top_companies.map((company, i) => (
                            <div key={i} className="px-6 py-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center font-mono text-xs font-bold text-primary-600">
                                        #{i + 1}
                                    </span>
                                    <span className="font-semibold text-surface-900">{company.name}</span>
                                </div>
                                <span className="badge-primary">{company.job_count} jobs</span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="px-6 py-8 text-center text-surface-600 text-sm">No companies yet</div>
                )}
            </div>
        </div>
    );
}
