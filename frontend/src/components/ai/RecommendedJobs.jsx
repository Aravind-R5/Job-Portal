import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { HiArrowUpRight, HiDocumentArrowUp, HiMapPin, HiSparkles } from 'react-icons/hi2';
import { useAuth } from '../../context/AuthContext';
import { aiService } from '../../services';
import { CardSkeleton } from '../ui/Skeleton';

export default function RecommendedJobs() {
    const { isAuthenticated, isCandidate } = useAuth();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [failed, setFailed] = useState(false);
    const fileInputRef = useRef(null);

    const loadRecommendations = useCallback(async () => {
        try {
            const data = await aiService.getRecommendedJobs();
            setJobs(Array.isArray(data) ? data : data?.results || []);
            setFailed(false);
        } catch {
            setFailed(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!isAuthenticated || !isCandidate) {
            setLoading(false);
            return;
        }
        loadRecommendations();
    }, [isAuthenticated, isCandidate, loadRecommendations]);

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;

        if (!file.name.toLowerCase().endsWith('.pdf')) {
            toast.error('Please upload a PDF file.');
            return;
        }

        setUploading(true);
        try {
            await aiService.uploadProfileResume(file);
            setLoading(true);
            await loadRecommendations();
            toast.success('Resume uploaded! Recommendations refreshed.');
        } catch {
            toast.error('Failed to upload resume. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    if (!isAuthenticated || !isCandidate || failed) {
        return null;
    }

    return (
        <section className="mb-8 animate-fade-in">
            <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="hidden"
            />

            <div className="glass-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-primary-600">
                            <HiSparkles className="w-4 h-4" />
                        </span>
                        <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-primary-600 font-semibold">
                                AI Semantic Match
                            </p>
                            <h2 className="font-display text-lg font-bold text-surface-900">
                                Recommended Jobs for Your Resume
                            </h2>
                        </div>
                    </div>
                    {jobs.length > 0 && (
                        <div className="flex items-center gap-2">
                            <span className="badge-primary">Top {jobs.length} Matches</span>
                            <button
                                type="button"
                                disabled={uploading}
                                onClick={() => fileInputRef.current?.click()}
                                className="btn-secondary text-xs py-1.5 px-3"
                            >
                                <HiDocumentArrowUp className="w-4 h-4 text-primary-600" />
                                {uploading ? 'Updating...' : 'Change Resume (PDF)'}
                            </button>
                        </div>
                    )}
                </div>

                {loading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Array.from({ length: 3 }).map((_, idx) => (
                            <CardSkeleton key={idx} />
                        ))}
                    </div>
                ) : jobs.length === 0 ? (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 px-5 py-6 text-center">
                        <p className="text-sm font-semibold text-surface-800">
                            Upload a resume to get recommendations
                        </p>
                        <p className="text-xs text-surface-600 mt-1 mb-4">
                            Upload your PDF resume here—or apply to any job—to unlock personalized AI job matching.
                        </p>
                        <button
                            type="button"
                            disabled={uploading}
                            onClick={() => fileInputRef.current?.click()}
                            className="btn-primary text-xs py-2 px-4"
                        >
                            <HiDocumentArrowUp className="w-4 h-4" />
                            {uploading ? 'Uploading & Matching...' : 'Upload PDF Resume'}
                        </button>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {jobs.map((job) => (
                            <Link
                                key={job.id}
                                to={`/jobs/${job.id}`}
                                className="glass-card-hover p-4 flex flex-col justify-between group"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                        <span className="text-xs font-semibold text-surface-600 truncate">
                                            {job.company?.name || 'Company'}
                                        </span>
                                        <span className="badge-success">
                                            {Math.round(job.match_score ?? 0)}% Match
                                        </span>
                                    </div>
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="font-display text-base font-bold text-surface-900 group-hover:text-primary-600 transition-colors">
                                            {job.title}
                                        </h3>
                                        <HiArrowUpRight className="w-4 h-4 text-surface-500 group-hover:text-primary-600 flex-shrink-0 mt-0.5" />
                                    </div>
                                </div>
                                <p className="text-xs text-surface-600 flex items-center gap-1 mt-3">
                                    <HiMapPin className="w-3.5 h-3.5 text-accent-500" />
                                    {job.location}
                                </p>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
