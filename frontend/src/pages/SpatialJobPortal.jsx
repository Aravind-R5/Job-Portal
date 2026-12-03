import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
    HiArrowLeft,
    HiArrowRight,
    HiArrowTopRightOnSquare,
    HiCheckCircle,
    HiDocumentArrowUp,
    HiFunnel,
    HiMagnifyingGlass,
    HiPaperAirplane,
    HiXMark,
} from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';
import { useSpatial } from '../context/SpatialContext';
import { applicationService, jobService } from '../services';

const JOB_TYPES = [
    { value: '', label: 'All Types' },
    { value: 'full_time', label: 'Full Time' },
    { value: 'remote', label: 'Remote' },
    { value: 'contract', label: 'Contract' },
    { value: 'internship', label: 'Internship' },
    { value: 'part_time', label: 'Part Time' },
];

const EXPERIENCE_LEVELS = [
    { value: '', label: 'All Levels' },
    { value: 'entry', label: 'Entry' },
    { value: 'mid', label: 'Mid' },
    { value: 'senior', label: 'Senior' },
    { value: 'lead', label: 'Lead' },
    { value: 'executive', label: 'Executive' },
];

function formatSalary(min, max) {
    const fmt = (n) => {
        if (n >= 100000) return `₹${(n / 100000).toFixed(1).replace('.0', '')}L`;
        if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;
        return `₹${n}`;
    };
    if (min && max) return `${fmt(min)} – ${fmt(max)}`;
    if (min) return `${fmt(min)}+`;
    if (max) return `Up to ${fmt(max)}`;
    return 'Competitive';
}

export default function SpatialJobPortal() {
    const navigate = useNavigate();
    const { isAuthenticated, isCandidate, isRecruiter, isAdmin } = useAuth();
    const {
        setSpatialJobs,
        hoveredJobId,
        setHoveredJobId,
        focusedJobId,
        setFocusedJobId,
        setOnSatelliteSelect,
    } = useSpatial();

    const [jobs, setJobs] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);
    const [fetchError, setFetchError] = useState(null);

    const [searchInput, setSearchInput] = useState('');
    const [appliedSearch, setAppliedSearch] = useState('');
    const [filters, setFilters] = useState({ job_type: '', experience_level: '', location: '' });
    const [showFilters, setShowFilters] = useState(false);

    const [selectedJob, setSelectedJob] = useState(null);
    const [jobDetail, setJobDetail] = useState(null);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');

    const [appliedJobIds, setAppliedJobIds] = useState(() => new Set());
    const [showApplyDrawer, setShowApplyDrawer] = useState(false);
    const [resumeFile, setResumeFile] = useState(null);
    const [coverLetter, setCoverLetter] = useState('');
    const [applying, setApplying] = useState(false);

    const loadJobs = useCallback(async () => {
        setLoadingJobs(true);
        setFetchError(null);
        try {
            const params = { page: 1 };
            if (appliedSearch.trim()) params.search = appliedSearch.trim();
            if (filters.job_type) params.job_type = filters.job_type;
            if (filters.experience_level) params.experience_level = filters.experience_level;
            if (filters.location.trim()) params.location = filters.location.trim();

            const data = await jobService.getJobs(params);
            const list = Array.isArray(data) ? data : data.results || [];
            setJobs(list);
            setSpatialJobs(list);
        } catch (err) {
            console.error('Failed to load jobs in 3D map:', err);
            setFetchError('Unable to reach job index service.');
        } finally {
            setLoadingJobs(false);
        }
    }, [appliedSearch, filters, setSpatialJobs]);

    useEffect(() => {
        loadJobs();
    }, [loadJobs]);

    useEffect(() => {
        if (!isAuthenticated || !isCandidate) {
            setAppliedJobIds(new Set());
            return;
        }
        let cancelled = false;
        applicationService
            .getMyApplications()
            .then((data) => {
                const apps = Array.isArray(data) ? data : data.results || [];
                if (!cancelled) {
                    setAppliedJobIds(new Set(apps.map((a) => a.job?.id).filter(Boolean)));
                }
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, [isAuthenticated, isCandidate]);

    const handleSelectJob = useCallback(
        async (job) => {
            setSelectedJob(job);
            setFocusedJobId(job.id);
            setShowApplyDrawer(false);
            setActiveTab('overview');
            setResumeFile(null);
            setCoverLetter('');
            setLoadingDetail(true);
            try {
                const detail = await jobService.getJobById(job.id);
                setJobDetail(detail);
            } catch {
                setJobDetail(job);
                toast.error('Failed to load full job dossier.');
            } finally {
                setLoadingDetail(false);
            }
        },
        [setFocusedJobId]
    );

    const handleClearSelection = useCallback(() => {
        setSelectedJob(null);
        setJobDetail(null);
        setFocusedJobId(null);
        setShowApplyDrawer(false);
    }, [setFocusedJobId]);

    useEffect(() => {
        setOnSatelliteSelect(() => handleSelectJob);
        return () => {
            setOnSatelliteSelect(null);
            setFocusedJobId(null);
            setHoveredJobId(null);
        };
    }, [handleSelectJob, setOnSatelliteSelect, setFocusedJobId, setHoveredJobId]);

    const selectedIndex = useMemo(
        () => (selectedJob ? jobs.findIndex((j) => j.id === selectedJob.id) : -1),
        [jobs, selectedJob]
    );

    const stepNode = (dir) => {
        if (jobs.length === 0) return;
        if (selectedIndex < 0) {
            handleSelectJob(dir > 0 ? jobs[0] : jobs[jobs.length - 1]);
            return;
        }
        const nextIdx = (selectedIndex + dir + jobs.length) % jobs.length;
        handleSelectJob(jobs[nextIdx]);
    };

    const handleApplySubmit = async (e) => {
        e.preventDefault();
        if (!selectedJob) return;
        if (!resumeFile) {
            toast.error('Please select a PDF resume.');
            return;
        }
        setApplying(true);
        try {
            await applicationService.applyForJob({
                jobId: selectedJob.id,
                resume: resumeFile,
                coverLetter,
            });
            toast.success('Application submitted successfully!');
            setAppliedJobIds((prev) => new Set(prev).add(selectedJob.id));
            setJobDetail((prev) => (prev ? { ...prev, has_applied: true } : prev));
            setShowApplyDrawer(false);
        } catch (error) {
            const msg =
                error.response?.data?.non_field_errors?.[0] ||
                error.response?.data?.detail ||
                'Application failed.';
            toast.error(msg);
        } finally {
            setApplying(false);
        }
    };

    const activeDetail = jobDetail || selectedJob;
    const isSelectedApplied = Boolean(
        activeDetail && (activeDetail.has_applied || appliedJobIds.has(activeDetail.id))
    );
    const dashboardRoute = isAdmin ? '/admin' : isRecruiter ? '/recruiter' : '/applications';
    const dashboardLabel = isAdmin ? 'Admin Console' : isRecruiter ? 'Recruiter Dashboard' : 'My Applications';

    return (
        <div className="relative w-screen h-screen overflow-hidden pointer-events-none">
            {/* Full-Width Search & Filter Bar */}
            <div className="fixed top-20 left-0 right-0 z-20 px-4 sm:px-6 lg:px-8 pointer-events-none">
                <div className="w-full flex flex-col gap-2">
                    <div className="pointer-events-auto glass-card px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                setAppliedSearch(searchInput);
                            }}
                            className="flex items-center gap-2 flex-1 min-w-[240px]"
                        >
                            <div className="relative flex-1">
                                <HiMagnifyingGlass className="w-4 h-4 text-surface-500 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={searchInput}
                                    onChange={(e) => setSearchInput(e.target.value)}
                                    placeholder="Search jobs, skills, or cities on the 3D map..."
                                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-surface-900 placeholder-surface-500 focus:outline-none focus:border-primary-500"
                                />
                            </div>
                            <button type="submit" className="btn-primary py-2 px-4 text-xs">
                                Search
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowFilters((v) => !v)}
                                className={`p-2 rounded-xl border transition-colors ${
                                    showFilters
                                        ? 'bg-primary-50 border-primary-300 text-primary-600'
                                        : 'bg-white border-slate-200 text-surface-700 hover:bg-slate-50'
                                }`}
                            >
                                <HiFunnel className="w-4 h-4" />
                            </button>
                        </form>

                        <div className="hidden lg:flex items-center gap-1.5">
                            {JOB_TYPES.map((t) => (
                                <button
                                    key={t.value}
                                    type="button"
                                    onClick={() => setFilters((f) => ({ ...f, job_type: t.value }))}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                                        filters.job_type === t.value
                                            ? 'bg-primary-500 border-primary-500 text-white'
                                            : 'bg-white border-slate-200 text-surface-700 hover:border-primary-300'
                                    }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>

                        {focusedJobId && (
                            <button
                                type="button"
                                onClick={handleClearSelection}
                                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-accent-500 text-white hover:bg-accent-600"
                            >
                                Reset Map View
                            </button>
                        )}
                    </div>

                    {showFilters && (
                        <div className="pointer-events-auto glass-card p-3 flex flex-wrap items-center gap-3 self-start">
                            <select
                                value={filters.job_type}
                                onChange={(e) => setFilters((f) => ({ ...f, job_type: e.target.value }))}
                                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-surface-900"
                            >
                                {JOB_TYPES.map((t) => (
                                    <option key={t.value} value={t.value}>
                                        {t.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filters.experience_level}
                                onChange={(e) =>
                                    setFilters((f) => ({ ...f, experience_level: e.target.value }))
                                }
                                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-surface-900"
                            >
                                {EXPERIENCE_LEVELS.map((l) => (
                                    <option key={l.value} value={l.value}>
                                        {l.label}
                                    </option>
                                ))}
                            </select>
                            <input
                                type="text"
                                value={filters.location}
                                onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
                                placeholder="Location..."
                                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-surface-900 placeholder-surface-500"
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchInput('');
                                    setAppliedSearch('');
                                    setFilters({ job_type: '', experience_level: '', location: '' });
                                }}
                                className="text-xs font-semibold text-accent-600 hover:underline px-2"
                            >
                                Reset
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Slide-Over Daylight Dossier Card */}
            {activeDetail && (
                <aside className="fixed right-4 sm:right-6 lg:right-8 top-36 bottom-36 z-30 w-[calc(100vw-2rem)] sm:w-[440px] pointer-events-none">
                    <div className="pointer-events-auto flex flex-col h-full glass-card overflow-hidden animate-slide-in-right">
                        <div className="px-6 pt-5 pb-4 border-b border-slate-200">
                            <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary-600">
                                    Pin #{String(Math.max(0, selectedIndex) + 1).padStart(2, '0')} • ID {activeDetail.id}
                                </span>
                                <div className="flex items-center gap-1">
                                    <Link
                                        to={`/jobs/${activeDetail.id}`}
                                        className="p-1.5 rounded-lg text-surface-600 hover:text-surface-900 hover:bg-slate-100"
                                    >
                                        <HiArrowTopRightOnSquare className="w-4 h-4" />
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={handleClearSelection}
                                        className="p-1.5 rounded-lg text-surface-600 hover:text-surface-900 hover:bg-slate-100"
                                    >
                                        <HiXMark className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            <h2 className="font-display text-2xl font-extrabold text-surface-900 leading-tight mb-1">
                                {activeDetail.title}
                            </h2>
                            <p className="text-xs text-surface-600">
                                <span className="text-surface-900 font-semibold">
                                    {activeDetail.company?.name || 'Company'}
                                </span>{' '}
                                • {activeDetail.location}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-1.5">
                                <span className="badge-primary">{activeDetail.job_type?.replace('_', ' ')}</span>
                                <span className="badge-info">{activeDetail.experience_level}</span>
                                <span className="badge-warning">
                                    {formatSalary(activeDetail.salary_min, activeDetail.salary_max)}
                                </span>
                            </div>

                            <div className="mt-4 flex gap-5 border-t border-slate-200 pt-3 text-xs font-semibold">
                                {[
                                    { id: 'overview', label: 'Overview' },
                                    { id: 'requirements', label: 'Requirements' },
                                    { id: 'company', label: 'Company' },
                                ].map((t) => (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => setActiveTab(t.id)}
                                        className={`pb-1 border-b-2 transition-colors ${
                                            activeTab === t.id
                                                ? 'border-primary-500 text-primary-600'
                                                : 'border-transparent text-surface-500 hover:text-surface-900'
                                        }`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 text-sm">
                            {loadingDetail ? (
                                <div className="space-y-3">
                                    <div className="skeleton h-4 w-full" />
                                    <div className="skeleton h-4 w-5/6" />
                                    <div className="skeleton h-4 w-2/3" />
                                </div>
                            ) : activeTab === 'overview' ? (
                                <>
                                    {activeDetail.skills && (
                                        <div className="flex flex-wrap gap-1.5">
                                            {activeDetail.skills.split(',').map((s, i) => (
                                                <span
                                                    key={i}
                                                    className="px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 font-mono text-[10px] text-surface-700"
                                                >
                                                    {s.trim()}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    <p className="text-surface-700 text-xs leading-relaxed whitespace-pre-line">
                                        {activeDetail.description}
                                    </p>
                                </>
                            ) : activeTab === 'requirements' ? (
                                <div className="space-y-4 text-xs text-surface-700 leading-relaxed whitespace-pre-line">
                                    <div>
                                        <p className="font-mono text-[10px] text-primary-600 font-semibold uppercase mb-1">
                                            Requirements
                                        </p>
                                        {activeDetail.requirements || 'Not specified.'}
                                    </div>
                                    <div>
                                        <p className="font-mono text-[10px] text-primary-600 font-semibold uppercase mb-1">
                                            Responsibilities
                                        </p>
                                        {activeDetail.responsibilities || 'Not specified.'}
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-2 text-xs text-surface-700">
                                    <p className="font-display text-lg font-bold text-surface-900">
                                        {activeDetail.company?.name}
                                    </p>
                                    <p>{activeDetail.company?.description || 'No description provided.'}</p>
                                    <p className="font-mono text-[10px] text-primary-600 font-semibold pt-2">
                                        {activeDetail.company?.industry || 'General'} •{' '}
                                        {activeDetail.company?.size || 'N/A'} employees
                                    </p>
                                </div>
                            )}

                            {showApplyDrawer && isAuthenticated && isCandidate && !isSelectedApplied && (
                                <form
                                    onSubmit={handleApplySubmit}
                                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                                >
                                    <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-dashed border-slate-300 hover:border-primary-400 cursor-pointer text-xs text-surface-700">
                                        <HiDocumentArrowUp className="w-4 h-4 text-primary-500 flex-shrink-0" />
                                        <span className="truncate">
                                            {resumeFile ? resumeFile.name : 'Attach PDF Resume *'}
                                        </span>
                                        <input
                                            type="file"
                                            accept=".pdf"
                                            className="hidden"
                                            onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                                        />
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={coverLetter}
                                        onChange={(e) => setCoverLetter(e.target.value)}
                                        placeholder="Optional cover letter..."
                                        className="input-field text-xs resize-none"
                                    />
                                    <button
                                        type="submit"
                                        disabled={applying}
                                        className="btn-primary w-full py-2 text-xs"
                                    >
                                        {applying ? 'Submitting...' : 'Submit Application'}
                                    </button>
                                </form>
                            )}
                        </div>

                        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50/80">
                            {isAuthenticated && isCandidate ? (
                                isSelectedApplied ? (
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                                            <HiCheckCircle className="w-4 h-4" /> Applied
                                        </span>
                                        <Link
                                            to="/applications"
                                            className="text-xs font-semibold text-primary-600 hover:underline"
                                        >
                                            Track Status →
                                        </Link>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setShowApplyDrawer((v) => !v)}
                                        className="btn-accent w-full py-2.5 text-xs rounded-xl"
                                    >
                                        <HiPaperAirplane className="w-4 h-4" />
                                        {showApplyDrawer ? 'Close Form' : 'Quick Apply'}
                                    </button>
                                )
                            ) : isAuthenticated ? (
                                <Link
                                    to={dashboardRoute}
                                    className="btn-secondary w-full py-2 text-xs"
                                >
                                    Open {dashboardLabel}
                                </Link>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => navigate('/login')}
                                    className="btn-primary w-full py-2.5 text-xs"
                                >
                                    Sign In to Apply
                                </button>
                            )}
                        </div>
                    </div>
                </aside>
            )}

            {/* Bottom Full-Width Map Pin Carousel */}
            <footer className="fixed bottom-4 left-0 right-0 z-20 px-4 sm:px-6 lg:px-8 pointer-events-none">
                <div className="w-full pointer-events-auto glass-card p-3">
                    <div className="flex items-center justify-between gap-2 mb-2 px-1">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-surface-700">
                            Click any 3D Map Pin or Card to Inspect ({jobs.length} live)
                        </span>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => stepNode(-1)}
                                disabled={jobs.length === 0}
                                className="p-1.5 rounded-lg bg-white border border-slate-200 text-surface-700 hover:text-surface-900 disabled:opacity-35"
                            >
                                <HiArrowLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => stepNode(1)}
                                disabled={jobs.length === 0}
                                className="p-1.5 rounded-lg bg-white border border-slate-200 text-surface-700 hover:text-surface-900 disabled:opacity-35"
                            >
                                <HiArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>

                    {loadingJobs ? (
                        <div className="flex gap-3 overflow-x-auto pb-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="skeleton h-16 min-w-[230px] flex-1 rounded-xl" />
                            ))}
                        </div>
                    ) : fetchError ? (
                        <div className="py-3 px-2 flex items-center justify-between text-xs text-rose-600 font-semibold">
                            <span>{fetchError}</span>
                            <button type="button" onClick={loadJobs} className="underline">
                                Retry
                            </button>
                        </div>
                    ) : jobs.length === 0 ? (
                        <p className="py-3 px-2 text-xs text-surface-600">
                            No jobs matched your search.
                        </p>
                    ) : (
                        <div className="flex gap-3 overflow-x-auto pb-1">
                            {jobs.map((job, idx) => {
                                const isActive = selectedJob?.id === job.id;
                                const isHovered = hoveredJobId === job.id;
                                const isApplied = appliedJobIds.has(job.id) || Boolean(job.has_applied);

                                return (
                                    <button
                                        key={job.id}
                                        type="button"
                                        onClick={() => handleSelectJob(job)}
                                        onMouseEnter={() => setHoveredJobId(job.id)}
                                        onMouseLeave={() => setHoveredJobId(null)}
                                        className={`min-w-[230px] flex-1 text-left px-3.5 py-2.5 rounded-xl border transition-all ${
                                            isActive
                                                ? 'bg-rose-50 border-accent-400 shadow-sm'
                                                : isHovered
                                                    ? 'bg-blue-50 border-primary-300'
                                                    : 'bg-white border-slate-200 hover:border-primary-300'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] mb-1">
                                            <span className={isActive ? 'text-accent-600 font-bold' : 'text-primary-600 font-bold'}>
                                                #{String(idx + 1).padStart(2, '0')}
                                            </span>
                                            <span className={isApplied ? 'text-emerald-600 font-semibold' : 'text-surface-600'}>
                                                {isApplied
                                                    ? 'Applied'
                                                    : formatSalary(job.salary_min, job.salary_max)}
                                            </span>
                                        </div>
                                        <p className="font-display text-sm font-bold text-surface-900 truncate">
                                            {job.title}
                                        </p>
                                        <p className="text-[11px] text-surface-600 truncate">
                                            {job.company?.name} • {job.location}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </footer>
        </div>
    );
}
