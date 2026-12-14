import { useState } from 'react';
import { HiDocumentText, HiSparkles } from 'react-icons/hi2';
import { aiService } from '../../services';
import { CardSkeleton } from '../ui/Skeleton';

export default function RankedApplicants({ jobId }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [ranked, setRanked] = useState([]);
    const [failed, setFailed] = useState(false);
    const [loadedOnce, setLoadedOnce] = useState(false);

    if (failed) {
        return null;
    }

    const handleToggle = async () => {
        const nextOpen = !open;
        setOpen(nextOpen);
        if (!nextOpen || loadedOnce) return;

        setLoading(true);
        try {
            const data = await aiService.getRankedApplicants(jobId);
            setRanked(Array.isArray(data) ? data : data?.results || []);
            setLoadedOnce(true);
        } catch {
            setFailed(true);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mb-6">
            <div className="flex items-center justify-end">
                <button
                    type="button"
                    onClick={handleToggle}
                    className="btn-secondary text-xs py-2 px-4"
                >
                    <HiSparkles className="w-4 h-4 text-primary-600" />
                    {open ? 'Hide AI Ranking' : 'Rank Applicants by AI Match'}
                </button>
            </div>

            {open && (
                <div className="glass-card p-6 mt-4 animate-fade-in">
                    <div className="flex items-center justify-between gap-2 mb-4">
                        <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-primary-600 font-semibold">
                                AI Resume Similarity
                            </p>
                            <h2 className="font-display text-lg font-bold text-surface-900">
                                Ranked Applicants
                            </h2>
                        </div>
                        {ranked.length > 0 && (
                            <span className="badge-primary">{ranked.length} Ranked</span>
                        )}
                    </div>

                    {loading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 2 }).map((_, idx) => (
                                <CardSkeleton key={idx} />
                            ))}
                        </div>
                    ) : ranked.length === 0 ? (
                        <p className="text-sm text-surface-600">
                            No ranked applicant matches available yet.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {ranked.map((app, idx) => {
                                const applicant = app.applicant || {};
                                return (
                                    <div
                                        key={app.id}
                                        className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center font-mono text-xs font-bold text-primary-600">
                                                #{idx + 1}
                                            </span>
                                            <div>
                                                <p className="font-semibold text-surface-900 text-sm">
                                                    {applicant.first_name} {applicant.last_name}
                                                </p>
                                                <p className="text-xs text-surface-600">{applicant.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="badge-success">
                                                {Math.round(app.match_score ?? 0)}% Match
                                            </span>
                                            {app.resume && (
                                                <a
                                                    href={app.resume}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="btn-secondary text-xs py-1 px-2.5"
                                                >
                                                    <HiDocumentText className="w-3.5 h-3.5 text-primary-600" />
                                                    Resume
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
