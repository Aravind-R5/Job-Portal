import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { HiCheckCircle, HiXCircle, HiArrowLeft, HiDocumentText, HiStar, HiFunnel } from 'react-icons/hi2';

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
                const res = await api.get(`/jobs/${jobId}/applicants/`);
                setApplicants(res.data.results || res.data);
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
            const res = await api.patch(`/jobs/applications/${appId}/status/`, { status: newStatus });
            setApplicants((prev) =>
                prev.map((a) => (a.id === appId ? { ...a, status: res.data.status } : a))
            );
            toast.success(`Application ${newStatus}`);
        } catch {
            toast.error('Failed to update status');
        }
    };

    const filteredApplicants = filter === 'all'
        ? applicants
        : applicants.filter((a) => a.status === filter);

    const counts = {
        all: applicants.length,
        pending: applicants.filter(a => a.status === 'pending').length,
        shortlisted: applicants.filter(a => a.status === 'shortlisted').length,
        accepted: applicants.filter(a => a.status === 'accepted').length,
        rejected: applicants.filter(a => a.status === 'rejected').length,
    };

    return (
        <div className="page-container">
            <button onClick={() => navigate(-1)} className="btn-ghost mb-4">
                <HiArrowLeft className="w-5 h-5" /> Back to Jobs
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-extrabold">
                        <span className="gradient-text">Applicants</span>
                    </h1>
                    <p className="text-surface-500 text-sm mt-1">
                        {counts.all} total &bull; {counts.pending} pending &bull; {counts.shortlisted} shortlisted &bull; {counts.accepted} accepted
                    </p>
                </div>

                {/* Filter */}
                <div className="flex items-center gap-2">
                    <HiFunnel className="w-4 h-4 text-surface-400" />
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
                    <HiDocumentText className="w-12 h-12 text-surface-300 mx-auto mb-4" />
                    <p className="text-lg font-semibold">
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
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center flex-shrink-0">
                                            <span className="text-white font-bold">
                                                {(applicant.first_name?.[0] || applicant.username?.[0] || '?').toUpperCase()}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="font-bold">{applicant.first_name} {applicant.last_name}</p>
                                            <p className="text-sm text-surface-500">{applicant.email}</p>
                                            <p className="text-xs text-surface-400 mt-1">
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
                                                className="btn-ghost text-sm"
                                            >
                                                <HiDocumentText className="w-4 h-4" /> Resume
                                            </a>
                                        )}

                                        {app.status !== 'shortlisted' && app.status !== 'accepted' && app.status !== 'rejected' && (
                                            <button
                                                onClick={() => updateStatus(app.id, 'shortlisted')}
                                                className="btn-ghost text-sm py-1.5 px-3 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20"
                                            >
                                                <HiStar className="w-4 h-4" /> Shortlist
                                            </button>
                                        )}
                                        {app.status !== 'accepted' && (
                                            <button
                                                onClick={() => updateStatus(app.id, 'accepted')}
                                                className="btn-success text-sm py-1.5 px-3"
                                            >
                                                <HiCheckCircle className="w-4 h-4" /> Accept
                                            </button>
                                        )}
                                        {app.status !== 'rejected' && (
                                            <button
                                                onClick={() => updateStatus(app.id, 'rejected')}
                                                className="btn-danger text-sm py-1.5 px-3"
                                            >
                                                <HiXCircle className="w-4 h-4" /> Reject
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {app.cover_letter && (
                                    <div className="mt-4 p-4 rounded-xl bg-surface-50 dark:bg-surface-800/50">
                                        <p className="text-xs font-semibold text-surface-500 mb-1">Cover Letter</p>
                                        <p className="text-sm text-surface-600 dark:text-surface-300">{app.cover_letter}</p>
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
