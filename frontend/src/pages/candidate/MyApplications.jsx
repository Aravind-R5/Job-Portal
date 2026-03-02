import { useState, useEffect } from 'react';
import api from '../../api/axios';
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
    const isRejected = currentStatus === 'rejected';

    if (isRejected) {
        return (
            <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/30">
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                    <HiXCircle className="w-5 h-5" />
                    <span className="text-sm font-semibold">Application was not selected</span>
                </div>
            </div>
        );
    }

    return (
        <div className="mt-4">
            <div className="flex items-center justify-between">
                {steps.map((step, i) => {
                    const stepNum = i + 1;
                    const isActive = cfg.step >= stepNum;
                    const isCurrent = cfg.step === stepNum;

                    return (
                        <div key={step} className="flex-1 flex items-center">
                            <div className="flex flex-col items-center flex-shrink-0">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${isActive
                                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                                        : 'bg-surface-200 dark:bg-surface-700 text-surface-400'
                                    } ${isCurrent ? 'ring-4 ring-primary-200 dark:ring-primary-800/50' : ''}`}>
                                    {isActive ? '✓' : stepNum}
                                </div>
                                <span className={`text-xs mt-1.5 font-medium ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-surface-400'
                                    }`}>
                                    {step}
                                </span>
                            </div>
                            {i < steps.length - 1 && (
                                <div className={`flex-1 h-0.5 mx-2 rounded transition-all duration-300 ${cfg.step > stepNum
                                        ? 'bg-primary-500'
                                        : 'bg-surface-200 dark:bg-surface-700'
                                    }`} />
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
                const res = await api.get('/jobs/applications/');
                setApplications(res.data.results || res.data);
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
                <h1 className="text-3xl font-extrabold mb-6">My Applications</h1>
                <div className="space-y-4">
                    {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <h1 className="text-3xl font-extrabold mb-2">
                My <span className="gradient-text">Applications</span>
            </h1>
            <p className="text-surface-500 dark:text-surface-400 mb-6">
                Track the status of all your job applications
            </p>

            {applications.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <HiDocumentText className="w-12 h-12 text-surface-300 mx-auto mb-4" />
                    <p className="text-lg font-semibold mb-2">No applications yet</p>
                    <p className="text-surface-500 dark:text-surface-400">Start applying to jobs to see your applications here</p>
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
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900/30 dark:to-accent-900/30 flex items-center justify-center flex-shrink-0">
                                            <HiDocumentText className="w-6 h-6 text-primary-500" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold">{job.title || 'Unknown Job'}</h3>
                                            <p className="text-sm text-surface-500 dark:text-surface-400">
                                                {company.name || 'Unknown Company'} &bull; {job.location || 'N/A'}
                                            </p>
                                            <p className="text-xs text-surface-400 mt-1">
                                                Applied {new Date(app.applied_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={cfg.class}>
                                            <StatusIcon className="w-3.5 h-3.5 mr-1" />
                                            {cfg.label}
                                        </span>
                                    </div>
                                </div>

                                {/* Status Tracker */}
                                <StatusTracker currentStatus={app.status} />
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
