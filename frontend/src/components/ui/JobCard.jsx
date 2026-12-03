import { Link } from 'react-router-dom';
import { HiMapPin, HiCurrencyDollar, HiClock, HiArrowUpRight } from 'react-icons/hi2';
import { useSpatial } from '../../context/SpatialContext';

const typeColors = {
    full_time: 'badge-primary',
    part_time: 'badge-info',
    contract: 'badge-warning',
    internship: 'badge-success',
    remote: 'badge-primary',
};

const typeLabels = {
    full_time: 'Full Time',
    part_time: 'Part Time',
    contract: 'Contract',
    internship: 'Internship',
    remote: 'Remote',
};

function formatSalary(min, max) {
    const fmt = (n) => {
        if (n >= 100000) return `₹${(n / 100000).toFixed(1).replace('.0', '')}L`;
        if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;
        return `₹${n}`;
    };
    if (min && max) return `${fmt(min)} – ${fmt(max)} / yr`;
    if (min) return `From ${fmt(min)}`;
    if (max) return `Up to ${fmt(max)}`;
    return 'Competitive';
}

function timeAgo(dateString) {
    const now = new Date();
    const date = new Date(dateString);
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return date.toLocaleDateString();
}

export default function JobCard({ job, index = 0 }) {
    const company = job.company || {};
    const { setHoveredJobId } = useSpatial();
    const code = String(index + 1).padStart(2, '0');

    return (
        <Link
            to={`/jobs/${job.id}`}
            onMouseEnter={() => setHoveredJobId(job.id)}
            onMouseLeave={() => setHoveredJobId(null)}
            className="block group h-full"
        >
            <div className="glass-card-hover p-6 h-full flex flex-col justify-between">
                <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2 font-mono text-[11px] text-surface-600">
                            <span className="font-bold text-primary-600">{code}</span>
                            <span className="text-slate-300">/</span>
                            <span className="truncate max-w-[160px] font-medium text-surface-700">
                                {company.name || 'Company'}
                            </span>
                        </div>
                        <span className={typeColors[job.job_type] || 'badge-primary'}>
                            {typeLabels[job.job_type] || job.job_type}
                        </span>
                    </div>

                    <div className="flex items-start justify-between gap-3 mb-3">
                        <h3 className="font-display text-xl font-bold text-surface-900 group-hover:text-primary-600 transition-colors leading-snug">
                            {job.title}
                        </h3>
                        <HiArrowUpRight className="w-5 h-5 text-surface-500 group-hover:text-primary-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all flex-shrink-0 mt-0.5" />
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-5 text-xs text-surface-700">
                        <span className="flex items-center gap-1">
                            <HiMapPin className="w-4 h-4 text-accent-500" />
                            {job.location}
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-surface-900">
                            <HiCurrencyDollar className="w-4 h-4 text-emerald-600" />
                            {formatSalary(job.salary_min, job.salary_max)}
                        </span>
                        <span className="flex items-center gap-1 text-surface-600">
                            <HiClock className="w-4 h-4" />
                            {timeAgo(job.created_at)}
                        </span>
                    </div>
                </div>

                {job.skills && (
                    <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-200/80">
                        {job.skills.split(',').slice(0, 4).map((skill, i) => (
                            <span
                                key={i}
                                className="px-2.5 py-0.5 font-mono text-[10px] rounded-md bg-slate-100 border border-slate-200 text-surface-700"
                            >
                                {skill.trim()}
                            </span>
                        ))}
                        {job.skills.split(',').length > 4 && (
                            <span className="px-2.5 py-0.5 font-mono text-[10px] rounded-md bg-slate-100 border border-slate-200 text-surface-600">
                                +{job.skills.split(',').length - 4}
                            </span>
                        )}
                    </div>
                )}
            </div>
        </Link>
    );
}
