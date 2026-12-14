import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { jobService } from '../../services';
import { useSpatial } from '../../context/SpatialContext';
import JobCard from '../../components/ui/JobCard';
import RecommendedJobs from '../../components/ai/RecommendedJobs';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { HiGlobeAlt, HiMagnifyingGlass, HiFunnel, HiXMark } from 'react-icons/hi2';

const jobTypes = [
    { value: '', label: 'All Types' },
    { value: 'full_time', label: 'Full Time' },
    { value: 'part_time', label: 'Part Time' },
    { value: 'contract', label: 'Contract' },
    { value: 'internship', label: 'Internship' },
    { value: 'remote', label: 'Remote' },
];

const experienceLevels = [
    { value: '', label: 'All Levels' },
    { value: 'entry', label: 'Entry Level' },
    { value: 'mid', label: 'Mid Level' },
    { value: 'senior', label: 'Senior Level' },
    { value: 'lead', label: 'Lead' },
    { value: 'executive', label: 'Executive' },
];

export default function JobBrowse() {
    const [searchParams] = useSearchParams();
    const { setSpatialJobs, setHoveredJobId } = useSpatial();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState(() => searchParams.get('search') || '');
    const [filters, setFilters] = useState({ job_type: '', experience_level: '', location: '' });
    const [showFilters, setShowFilters] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchJobs = async (queryOverride) => {
        setLoading(true);
        try {
            const activeSearch = typeof queryOverride === 'string' ? queryOverride : search;
            const params = { page, search: activeSearch };
            if (filters.job_type) params.job_type = filters.job_type;
            if (filters.experience_level) params.experience_level = filters.experience_level;
            if (filters.location) params.location = filters.location;

            const data = await jobService.getJobs(params);
            const list = data.results || data;
            setJobs(list);
            setSpatialJobs(list);
            if (data.count) {
                setTotalPages(Math.ceil(data.count / 12));
            }
        } catch (err) {
            console.error('Failed to fetch jobs:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
        return () => setHoveredJobId(null);
    }, [page, filters]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchJobs();
    };

    const clearFilters = () => {
        setFilters({ job_type: '', experience_level: '', location: '' });
        setSearch('');
        setPage(1);
        fetchJobs('');
    };

    const hasActiveFilters = filters.job_type || filters.experience_level || filters.location || search;

    return (
        <div className="page-container">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary-600 font-semibold mb-1.5">
                        Open Opportunities
                    </p>
                    <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-surface-900 tracking-tight">
                        Browse <span className="text-primary-600">Positions</span>
                    </h1>
                    <p className="text-surface-600 text-sm mt-2">
                        Hover any role card to highlight its pin on the 3D map, or open the interactive map view.
                    </p>
                </div>

                <Link to="/3d-preview" className="btn-accent rounded-full self-start md:self-auto">
                    <HiGlobeAlt className="w-5 h-5" />
                    Interactive 3D Map
                </Link>
            </div>

            <RecommendedJobs />

            <div className="glass-card p-4 mb-8">
                <form onSubmit={handleSearch} className="flex gap-3">
                    <div className="relative flex-1">
                        <HiMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-500" />
                        <input
                            type="text"
                            className="input-field pl-11"
                            placeholder="Search jobs, skills, companies..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn-primary">
                        Search
                    </button>
                    <button
                        type="button"
                        onClick={() => setShowFilters(!showFilters)}
                        className={`btn-secondary ${showFilters ? 'border-primary-500 text-primary-600' : ''}`}
                    >
                        <HiFunnel className="w-4 h-4" />
                        <span className="hidden sm:inline">Filters</span>
                    </button>
                </form>

                {showFilters && (
                    <div className="grid sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-200 animate-slide-up">
                        <div>
                            <label className="input-label">Job Type</label>
                            <select
                                className="input-field"
                                value={filters.job_type}
                                onChange={(e) => setFilters({ ...filters, job_type: e.target.value })}
                            >
                                {jobTypes.map((t) => (
                                    <option key={t.value} value={t.value}>
                                        {t.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="input-label">Experience</label>
                            <select
                                className="input-field"
                                value={filters.experience_level}
                                onChange={(e) => setFilters({ ...filters, experience_level: e.target.value })}
                            >
                                {experienceLevels.map((l) => (
                                    <option key={l.value} value={l.value}>
                                        {l.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="input-label">Location</label>
                            <input
                                type="text"
                                className="input-field"
                                placeholder="e.g. Bengaluru, Remote"
                                value={filters.location}
                                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                            />
                        </div>
                    </div>
                )}

                {hasActiveFilters && (
                    <div className="mt-3 flex items-center gap-2">
                        <button
                            onClick={clearFilters}
                            className="text-xs font-semibold text-primary-600 flex items-center gap-1 hover:underline"
                        >
                            <HiXMark className="w-4 h-4" /> Clear all filters
                        </button>
                    </div>
                )}
            </div>

            {loading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <CardSkeleton key={i} />
                    ))}
                </div>
            ) : jobs.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <p className="font-display text-xl font-bold text-surface-900 mb-2">No jobs found</p>
                    <p className="text-surface-600 text-sm">Try adjusting your search or filters</p>
                </div>
            ) : (
                <>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {jobs.map((job, idx) => (
                            <JobCard key={job.id} job={job} index={idx} />
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center justify-center gap-3 mt-10">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="btn-secondary text-sm disabled:opacity-40"
                            >
                                Previous
                            </button>
                            <span className="px-4 py-2 font-mono text-xs text-surface-700 font-semibold">
                                Page {page} of {totalPages}
                            </span>
                            <button
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="btn-secondary text-sm disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
