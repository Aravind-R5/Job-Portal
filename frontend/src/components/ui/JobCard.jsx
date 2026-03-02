import { Link } from 'react-router-dom';
import { HiMapPin, HiCurrencyDollar, HiClock, HiBriefcase } from 'react-icons/hi2';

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
    if (min && max) return `${fmt(min)} - ${fmt(max)} / yr`;
    if (min) return `From ${fmt(min)} / yr`;
    if (max) return `Up to ${fmt(max)} / yr`;
    return 'Not specified';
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

export default function JobCard({ job }) {
    const company = job.company || {};

    return (
        <Link to={`/jobs/${job.id}`} className="block group h-full">
            <div className="glass-card-hover p-6 h-full flex flex-col">
                {/* Header */}
                <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900/30 dark:to-accent-900/30 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                        {company.logo ? (
                            <img src={company.logo} alt={company.name} className="w-8 h-8 rounded-lg object-cover" />
                        ) : (
                            <HiBriefcase className="w-6 h-6 text-primary-500" />
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-surface-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors truncate">
                            {job.title}
                        </h3>
                        <p className="text-sm text-surface-500 dark:text-surface-400 truncate">
                            {company.name || 'Unknown Company'}
                        </p>
                    </div>
                    <span className={typeColors[job.job_type] || 'badge-primary'}>
                        {typeLabels[job.job_type] || job.job_type}
                    </span>
                </div>

                {/* Details */}
                <div className="flex flex-wrap gap-3 mb-4 text-sm text-surface-500 dark:text-surface-400">
                    <span className="flex items-center gap-1">
                        <HiMapPin className="w-4 h-4" />
                        {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                        <HiCurrencyDollar className="w-4 h-4" />
                        {formatSalary(job.salary_min, job.salary_max)}
                    </span>
                    <span className="flex items-center gap-1">
                        <HiClock className="w-4 h-4" />
                        {timeAgo(job.created_at)}
                    </span>
                </div>

                {/* Skills — pushed to bottom */}
                <div className="mt-auto">
                    {job.skills && (
                        <div className="flex flex-wrap gap-1.5">
                            {job.skills.split(',').slice(0, 4).map((skill, i) => (
                                <span
                                    key={i}
                                    className="px-2.5 py-0.5 text-xs font-medium rounded-lg bg-surface-100 dark:bg-surface-700 text-surface-600 dark:text-surface-300"
                                >
                                    {skill.trim()}
                                </span>
                            ))}
                            {job.skills.split(',').length > 4 && (
                                <span className="px-2.5 py-0.5 text-xs font-medium rounded-lg bg-surface-100 dark:bg-surface-700 text-surface-500">
                                    +{job.skills.split(',').length - 4}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
}
