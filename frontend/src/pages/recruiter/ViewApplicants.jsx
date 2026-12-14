import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { applicationService } from '../../services';
import toast from 'react-hot-toast';
import RankedApplicants from '../../components/ai/RankedApplicants';
import {
    HiCheckCircle,
    HiXCircle,
    HiArrowLeft,
    HiDocumentText,
    HiStar,
    HiFunnel,
} from 'react-icons/hi2';

const statusConfig = {
    pending: { label: 'Pending', class: 'badge-warning' },
    reviewed: { label: 'Reviewed', class: 'badge-info' },
    shortlisted: { label: 'Shortlisted', class: 'badge-primary' },
    accepted: { label: 'Accepted', class: 'badge-success' },
    rejected: { label: 'Rejected', class: 'badge-danger' },
};

export default function ViewApplicants() {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const [applicants, setApplicants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        const fetchApplicants = async () => {
            try {
                const data = await applicationService.getJobApplicants(jobId);
                setApplicants(data.results || data);
            } catch (err) {
                console.error('Failed to fetch applicants:', err);
                toast.error('Failed to load applicants');
            } finally {
                setLoading(false);
            }
        };
        fetchApplicants();
    }, [jobId]);

    const updateStatus = async (appId, newStatus) => {
        try {
            const data = await applicationService.updateApplicationStatus(appId, newStatus);
            setApplicants((prev) =>
                prev.map((a) => (a.id === appId ? { ...a, status: data.status } : a))
            );
            toast.success(`Application ${newStatus}`);
        } catch {
            toast.error('Failed to update status');
        }
    };

    const filteredApplicants =
        filter === 'all' ? applicants : applicants.filter((a) => a.status === filter);

    const counts = {
        all: applicants.length,
        pending: applicants.filter((a) => a.status === 'pending').length,
        shortlisted: applicants.filter((a) => a.status === 'shortlisted').length,
        accepted: applicants.filter((a) => a.status === 'accepted').length,
        rejected: applicants.filter((a) => a.status === 'rejected').length,
    };

    return (
        <div className="page-container">
            <button onClick={() => navigate(-1)} className="btn-ghost mb-5">
                <HiArrowLeft className="w-4 h-4" /> Back to Dashboard
            </button>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary-600 font-semibold mb-1.5">
                        Job #{jobId} Applicants
                    </p>
                    <h1 className="font-display text-3xl font-extrabold text-surface-900">
                        Review <span className="text-primary-600">Candidates</span>
                    </h1>
                    <p className="text-surface-600 text-sm mt-1">
                        {counts.all} total • {counts.pending} pending • {counts.shortlisted} shortlisted • {counts.accepted} accepted
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <HiFunnel className="w-4 h-4 text-primary-600" />
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="input-field py-2 px-3 text-sm w-auto"
                    >
                        <option value="all">All ({counts.all})</option>
                        <option value="pending">Pending ({counts.pending})</option>
                        <option value="shortlisted">Shortlisted ({counts.shortlisted})</option>
                        <option value="accepted">Accepted ({counts.accepted})</option>
                        <option value="rejected">Rejected ({counts.rejected})</option>
                    </select>
                </div>
            </div>

            <RankedApplicants jobId={jobId} />

            {loading ? (
                <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="glass-card p-6">
                            <div className="skeleton h-6 w-48 mb-2" />
                            <div className="skeleton h-4 w-32" />
                        </div>
                    ))}
                </div>
            ) : filteredApplicants.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <HiDocumentText className="w-12 h-12 text-primary-400 mx-auto mb-4" />
                    <p className="font-display text-lg font-semibold text-surface-900">
                        {filter === 'all' ? 'No applicants yet' : `No ${filter} applicants`}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredApplicants.map((app) => {
                        const applicant = app.applicant || {};
                        const cfg = statusConfig[app.status] || statusConfig.pending;

                        return (
                            <div key={app.id} className="glass-card p-6 animate-fade-in">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center flex-shrink-0">
                                            <span className="font-display text-primary-600 font-bold">
                                                {(applicant.first_name?.[0] || applicant.username?.[0] || '?').toUpperCase()}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="font-display text-lg font-bold text-surface-900">
                                                {applicant.first_name} {applicant.last_name}
                                            </p>
                                            <p className="text-sm text-surface-600">{applicant.email}</p>
                                            <p className="font-mono text-[10px] text-surface-500 uppercase mt-1">
                                                Applied {new Date(app.applied_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className={cfg.class}>{cfg.label}</span>

                                        {app.resume && (
                                            <a
                                                href={app.resume}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn-secondary text-xs py-1.5 px-3"
                                            >
                                                <HiDocumentText className="w-4 h-4 text-primary-600" /> Resume
                                            </a>
                                        )}

                                        {app.status !== 'shortlisted' &&
                                            app.status !== 'accepted' &&
                                            app.status !== 'rejected' && (
                                                <button
                                                    onClick={() => updateStatus(app.id, 'shortlisted')}
                                                    className="btn-secondary text-xs py-1.5 px-3 text-primary-600 border-blue-200"
                                                >
                                                    <HiStar className="w-4 h-4" /> Shortlist
                                                </button>
                                            )}
                                        {app.status !== 'accepted' && (
                                            <button
                                                onClick={() => updateStatus(app.id, 'accepted')}
                                                className="btn-success text-xs py-1.5 px-3"
                                            >
                                                <HiCheckCircle className="w-4 h-4" /> Accept
                                            </button>
                                        )}
                                        {app.status !== 'rejected' && (
                                            <button
                                                onClick={() => updateStatus(app.id, 'rejected')}
                                                className="btn-danger text-xs py-1.5 px-3"
                                            >
                                                <HiXCircle className="w-4 h-4" /> Reject
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {app.cover_letter && (
                                    <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                                        <p className="font-mono text-[10px] uppercase tracking-wider text-surface-600 font-semibold mb-1">
                                            Cover Letter
                                        </p>
                                        <p className="text-sm text-surface-700">{app.cover_letter}</p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
