import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSpatial } from '../context/SpatialContext';
import { jobService } from '../services';
import {
    HiArrowRight,
    HiArrowUpRight,
    HiGlobeAlt,
    HiMagnifyingGlass,
    HiMapPin,
} from 'react-icons/hi2';

export default function LandingPage() {
    const { isAuthenticated, user } = useAuth();
    const { setSpatialJobs, setHoveredJobId } = useSpatial();
    const [featuredJobs, setFeaturedJobs] = useState([]);
    const [quickQuery, setQuickQuery] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        let cancelled = false;
        const loadPreview = async () => {
            try {
                const data = await jobService.getJobs({ page: 1 });
                const list = Array.isArray(data) ? data : data.results || [];
                if (!cancelled) {
                    setFeaturedJobs(list.slice(0, 4));
                    setSpatialJobs(list);
                }
            } catch {
                // Non-blocking on landing page
            }
        };
        loadPreview();
        return () => {
            cancelled = true;
            setHoveredJobId(null);
        };
    }, [setSpatialJobs, setHoveredJobId]);

    const dashboardLink =
        user?.role === 'admin' ? '/admin' : user?.role === 'recruiter' ? '/recruiter' : '/jobs';

    const handleQuickSearch = (e) => {
        e.preventDefault();
        const q = quickQuery.trim();
        navigate(q ? `/jobs?search=${encodeURIComponent(q)}` : '/jobs');
    };

    return (
        <div className="relative min-h-screen pt-24 pb-16">
            {/* Hero Section — Asymmetric Editorial Left + Open 3D Isometric Diorama Right */}
            <section className="w-full px-4 sm:px-6 lg:px-10 pt-6 pb-14">
                <div className="grid lg:grid-cols-12 gap-8 items-center min-h-[calc(100vh-12rem)]">
                    {/* Left Editorial Block */}
                    <div className="lg:col-span-5 glass-card p-8 sm:p-10 animate-slide-up">
                        <div className="inline-block border-2 border-primary-600 px-3.5 py-1 text-primary-600 font-display font-bold text-sm tracking-wide mb-5">
                            Global Talent &amp; Hiring Platform
                        </div>

                        <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-primary-600 leading-[1.04] mb-5">
                            Finding{' '}
                            <span className="text-surface-900 block">Opportunities</span>
                        </h1>

                        <p className="text-surface-700 text-base leading-relaxed mb-7">
                            Explore verified openings across engineering, design, product, and operations—mapped interactively so candidates and recruiters connect faster.
                        </p>

                        {/* Interactive Search Bar */}
                        <form onSubmit={handleQuickSearch} className="flex gap-2 mb-6">
                            <div className="relative flex-1">
                                <HiMagnifyingGlass className="w-5 h-5 text-surface-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={quickQuery}
                                    onChange={(e) => setQuickQuery(e.target.value)}
                                    placeholder="Search job title, skill, or city..."
                                    className="input-field pl-11 py-3"
                                />
                            </div>
                            <button type="submit" className="btn-primary px-5">
                                Search
                            </button>
                        </form>

                        <div className="flex flex-wrap items-center gap-3 mb-8">
                            <Link to="/3d-preview" className="btn-accent rounded-full px-6 py-3">
                                <HiGlobeAlt className="w-5 h-5" />
                                Explore 3D Map
                            </Link>

                            {isAuthenticated ? (
                                <Link to={dashboardLink} className="btn-secondary rounded-full px-6 py-3">
                                    Open Dashboard
                                    <HiArrowRight className="w-4 h-4" />
                                </Link>
                            ) : (
                                <Link to="/jobs" className="btn-secondary rounded-full px-6 py-3">
                                    Browse All Jobs
                                    <HiArrowRight className="w-4 h-4" />
                                </Link>
                            )}
                        </div>

                        {/* Numbered Editorial Note (Inspired by Reference 1) */}
                        <div className="flex items-start gap-4 pt-6 border-t border-slate-200">
                            <span className="font-display text-3xl font-extrabold text-rose-300 leading-none">
                                01
                            </span>
                            <p className="text-xs sm:text-sm text-surface-700 leading-relaxed">
                                Upload your PDF resume once, apply to live roles in seconds, and track every review stage from shortlist to acceptance.
                            </p>
                        </div>
                    </div>

                    {/* Right Stage — Transparent over 3D Isometric Talent Map + Callout Badges */}
                    <div className="lg:col-span-7 flex flex-col justify-between min-h-[420px] lg:min-h-[540px] pointer-events-none">
                        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-end justify-end gap-4 pointer-events-auto">
                            <div className="glass-card px-5 py-4 max-w-xs border-b-4 border-b-primary-500">
                                <h2 className="font-display text-base font-bold text-primary-600 mb-1">
                                    Anticipate Needs
                                </h2>
                                <p className="text-xs text-surface-700 leading-relaxed">
                                    Real-time role filtering by experience, location, and work type across verified employers.
                                </p>
                            </div>
                            <div className="glass-card px-5 py-4 max-w-xs border-b-4 border-b-accent-500">
                                <h2 className="font-display text-base font-bold text-primary-600 mb-1">
                                    Direct Hiring Flow
                                </h2>
                                <p className="text-xs text-surface-700 leading-relaxed">
                                    Recruiters publish roles, review resumes, and update applicant statuses instantaneously.
                                </p>
                            </div>
                        </div>

                        {/* Live Job Pins Strip Floating at Bottom-Right */}
                        {featuredJobs.length > 0 && (
                            <div className="mt-auto pt-8 pointer-events-auto">
                                <div className="flex items-center justify-between mb-2 px-1">
                                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-surface-700">
                                        Live Map Positions ({featuredJobs.length})
                                    </span>
                                    <Link
                                        to="/3d-preview"
                                        className="font-mono text-[11px] font-semibold text-primary-600 hover:underline"
                                    >
                                        Interact in 3D →
                                    </Link>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-3">
                                    {featuredJobs.map((job, idx) => (
                                        <Link
                                            key={job.id}
                                            to={`/jobs/${job.id}`}
                                            onMouseEnter={() => setHoveredJobId(job.id)}
                                            onMouseLeave={() => setHoveredJobId(null)}
                                            className="glass-card-hover px-4 py-3.5 flex items-center justify-between gap-3 group"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 font-mono text-[10px] text-surface-600 mb-0.5">
                                                    <span className="font-bold text-accent-500">
                                                        #{String(idx + 1).padStart(2, '0')}
                                                    </span>
                                                    <span className="truncate">{job.company?.name}</span>
                                                </div>
                                                <h3 className="font-display text-sm font-bold text-surface-900 group-hover:text-primary-600 truncate">
                                                    {job.title}
                                                </h3>
                                                <p className="text-[11px] text-surface-600 flex items-center gap-1 mt-0.5">
                                                    <HiMapPin className="w-3.5 h-3.5 text-accent-500" />
                                                    {job.location}
                                                </p>
                                            </div>
                                            <HiArrowUpRight className="w-4 h-4 text-surface-500 group-hover:text-primary-600 flex-shrink-0" />
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Interactive Workflow Strip */}
            <section className="w-full px-4 sm:px-6 lg:px-10 pb-12">
                <div className="glass-card overflow-hidden">
                    <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                        <div className="p-7 hover:bg-blue-50/40 transition-colors">
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-100 text-primary-600 font-mono text-xs font-bold mb-3">
                                01
                            </span>
                            <h3 className="font-display text-lg font-bold text-surface-900 mb-1.5">
                                Interactive Job Discovery
                            </h3>
                            <p className="text-sm text-surface-700 leading-relaxed">
                                Browse standard dossiers or inspect openings directly on our 3D isometric talent map.
                            </p>
                        </div>
                        <div className="p-7 hover:bg-rose-50/40 transition-colors">
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-rose-100 text-accent-600 font-mono text-xs font-bold mb-3">
                                02
                            </span>
                            <h3 className="font-display text-lg font-bold text-surface-900 mb-1.5">
                                Candidate Pipeline Tracking
                            </h3>
                            <p className="text-sm text-surface-700 leading-relaxed">
                                Follow every submitted application from review and shortlisting through final offer.
                            </p>
                        </div>
                        <div className="p-7 hover:bg-amber-50/40 transition-colors">
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-100 text-amber-700 font-mono text-xs font-bold mb-3">
                                03
                            </span>
                            <h3 className="font-display text-lg font-bold text-surface-900 mb-1.5">
                                Recruiter &amp; Admin Suites
                            </h3>
                            <p className="text-sm text-surface-700 leading-relaxed">
                                Dedicated workspaces to publish roles, manage companies, triage applicants, and monitor analytics.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="w-full px-4 sm:px-6 lg:px-10">
                <div className="glass-card px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <HiGlobeAlt className="w-5 h-5 text-primary-500" />
                        <span className="font-display font-extrabold text-sm text-surface-900">
                            Work<span className="text-primary-500">Nest</span>
                        </span>
                    </div>
                    <p className="text-xs text-surface-600">© 2026 WorkNest. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
