import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationService } from '../../services';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { HiDocumentText, HiClock, HiCheckCircle, HiXCircle, HiEye, HiStar } from 'react-icons/hi2';

const statusConfig = {
    pending: { label: 'Pending', class: 'badge-warning', icon: HiClock, step: 1 },
    reviewed: { label: 'Reviewed', class: 'badge-info', icon: HiEye, step: 2 },
    shortlisted: { label: 'Shortlisted', class: 'badge-primary', icon: HiStar, step: 3 },
    accepted: { label: 'Accepted', class: 'badge-success', icon: HiCheckCircle, step: 4 },
    rejected: { label: 'Rejected', class: 'badge-danger', icon: HiXCircle, step: 0 },
};

const steps = ['Applied', 'Reviewed', 'Shortlisted', 'Accepted'];

function StatusTracker({ currentStatus }) {
    const cfg = statusConfig[currentStatus] || statusConfig.pending;
    if (currentStatus === 'rejected') {
        return (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200">
                <div className="flex items-center gap-2 text-rose-700 text-xs font-semibold">
                    <HiXCircle className="w-4 h-4" />
                    <span>Application was not selected</span>
                </div>
            </div>
        );
    }

    return (
        <div className="mt-5">
            <div className="flex items-center justify-between">
                {steps.map((step, i) => {
                    const stepNum = i + 1;
                    const isActive = cfg.step >= stepNum;
                    const isCurrent = cfg.step === stepNum;

                    return (
                        <div key={step} className="flex-1 flex items-center">
                            <div className="flex flex-col items-center flex-shrink-0">
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 border ${
                                        isActive
                                            ? 'bg-primary-500 text-white border-primary-500 shadow-glow'
                                            : 'bg-slate-100 border-slate-200 text-surface-500'
                                    } ${isCurrent ? 'ring-4 ring-blue-100' : ''}`}
                                >
                                    {isActive ? '✓' : stepNum}
                                </div>
                                <span
                                    className={`font-mono text-[10px] mt-1.5 font-semibold ${
                                        isActive ? 'text-primary-600' : 'text-surface-500'
                                    }`}
                                >
                                    {step}
                                </span>
                            </div>
                            {i < steps.length - 1 && (
                                <div
                                    className={`flex-1 h-0.5 mx-2 rounded transition-all duration-300 ${
                                        cfg.step > stepNum ? 'bg-primary-500' : 'bg-slate-200'
                                    }`}
                                />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default function MyApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const data = await applicationService.getMyApplications();
                setApplications(data.results || data);
            } catch (err) {
                console.error('Failed to fetch applications:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, []);

    if (loading) {
        return (
            <div className="page-container">
                <h1 className="font-display text-3xl font-extrabold text-surface-900 mb-6">My Applications</h1>
                <div className="space-y-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <CardSkeleton key={i} />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="mb-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary-600 font-semibold mb-1.5">
                    Application Pipeline
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-surface-900">
                    My <span className="text-primary-600">Applications</span>
                </h1>
                <p className="text-surface-600 text-sm mt-1">Track the status of all your submitted applications</p>
            </div>

            {applications.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <HiDocumentText className="w-12 h-12 text-primary-400 mx-auto mb-4" />
                    <p className="font-display text-xl font-bold text-surface-900 mb-2">No applications yet</p>
                    <p className="text-surface-600 text-sm mb-6">
                        Start applying to open roles to track your progress here
                    </p>
                    <Link to="/jobs" className="btn-primary rounded-full">
                        Browse Jobs
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {applications.map((app) => {
                        const cfg = statusConfig[app.status] || statusConfig.pending;
                        const StatusIcon = cfg.icon;
                        const job = app.job || {};
                        const company = job.company || {};

                        return (
                            <div key={app.id} className="glass-card-hover p-6 animate-fade-in">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center flex-shrink-0">
                                            <HiDocumentText className="w-6 h-6 text-primary-500" />
                                        </div>
                                        <div>
                                            <h3 className="font-display text-lg font-bold text-surface-900">
                                                {job.title || 'Unknown Job'}
                                            </h3>
                                            <p className="text-sm text-surface-600">
                                                {company.name || 'Unknown Company'} • {job.location || 'N/A'}
                                            </p>
                                            <p className="font-mono text-[10px] text-surface-500 uppercase mt-1">
                                                Applied {new Date(app.applied_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <span className={cfg.class}>
                                        <StatusIcon className="w-3.5 h-3.5 mr-1" />
                                        {cfg.label}
                                    </span>
                                </div>

                                <StatusTracker currentStatus={app.status} />
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
