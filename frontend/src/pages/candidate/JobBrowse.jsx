import { useState, useEffect } from 'react';
import api from '../../api/axios';
import JobCard from '../../components/ui/JobCard';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { HiMagnifyingGlass, HiFunnel, HiXMark } from 'react-icons/hi2';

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
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filters, setFilters] = useState({ job_type: '', experience_level: '', location: '' });
    const [showFilters, setShowFilters] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const params = { page, search };
            if (filters.job_type) params.job_type = filters.job_type;
            if (filters.experience_level) params.experience_level = filters.experience_level;
            if (filters.location) params.location = filters.location;

            const res = await api.get('/jobs/', { params });
            setJobs(res.data.results || res.data);
            if (res.data.count) {
                setTotalPages(Math.ceil(res.data.count / 12));
            }
        } catch (err) {
            console.error('Failed to fetch jobs:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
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
    };

    const hasActiveFilters = filters.job_type || filters.experience_level || filters.location || search;

    return (
        <div className="page-container">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold mb-2">
                    Find Your <span className="gradient-text">Perfect Job</span>
                </h1>
                <p className="text-surface-500 dark:text-surface-400">
                    Discover opportunities that match your skills and aspirations
                </p>
            </div>

            {/* Search & Filter Bar */}
            <div className="glass-card p-4 mb-6">
                <form onSubmit={handleSearch} className="flex gap-3">
                    <div className="relative flex-1">
                        <HiMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                        <input
                            type="text"
                            className="input-field pl-10"
                            placeholder="Search jobs, skills, companies..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn-primary">Search</button>
                    <button
                        type="button"
                        onClick={() => setShowFilters(!showFilters)}
                        className={`btn-secondary ${showFilters ? 'ring-2 ring-primary-500' : ''}`}
                    >
                        <HiFunnel className="w-5 h-5" />
                        <span className="hidden sm:inline">Filters</span>
                    </button>
                </form>

                {/* Filter Panel */}
                {showFilters && (
                    <div className="grid sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-surface-200 dark:border-surface-700 animate-slide-up">
                        <div>
                            <label className="input-label">Job Type</label>
                            <select
                                className="input-field"
                                value={filters.job_type}
                                onChange={(e) => setFilters({ ...filters, job_type: e.target.value })}
                            >
                                {jobTypes.map((t) => (
                                    <option key={t.value} value={t.value}>{t.label}</option>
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
                                    <option key={l.value} value={l.value}>{l.label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="input-label">Location</label>
                            <input
                                type="text"
                                className="input-field"
                                placeholder="e.g. San Francisco"
                                value={filters.location}
                                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                            />
                        </div>
                    </div>
                )}

                {hasActiveFilters && (
                    <div className="mt-3 flex items-center gap-2">
                        <button onClick={clearFilters} className="text-xs text-primary-600 dark:text-primary-400 font-semibold flex items-center gap-1 hover:underline">
                            <HiXMark className="w-4 h-4" /> Clear all filters
                        </button>
                    </div>
                )}
            </div>

            {/* Results */}
            {loading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
                </div>
            ) : jobs.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <p className="text-lg font-semibold mb-2">No jobs found</p>
                    <p className="text-surface-500 dark:text-surface-400">Try adjusting your search or filters</p>
                </div>
            ) : (
                <>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {jobs.map((job) => <JobCard key={job.id} job={job} />)}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-center gap-2 mt-8">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="btn-secondary text-sm disabled:opacity-50"
                            >
                                Previous
                            </button>
                            <span className="px-4 py-2 text-sm font-medium">
                                Page {page} of {totalPages}
                            </span>
                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="btn-secondary text-sm disabled:opacity-50"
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
