import { useState, useEffect } from 'react';
import { jobService } from '../../services';
import { Link } from 'react-router-dom';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { HiBriefcase, HiEye } from 'react-icons/hi2';

export default function ManageJobs() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchJobs = async () => {
        try {
            const data = await jobService.getJobs();
            setJobs(data.results || data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    return (
        <div className="page-container">
            <div className="mb-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary-600 font-semibold mb-1.5">
                    Admin Console
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-surface-900">
                    Manage <span className="text-primary-600">Jobs</span>
                </h1>
            </div>

            {loading ? (
                <TableSkeleton rows={6} cols={5} />
            ) : jobs.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <HiBriefcase className="w-12 h-12 text-primary-400 mx-auto mb-4" />
                    <p className="font-display text-lg font-semibold text-surface-900">No jobs found</p>
                </div>
            ) : (
                <div className="glass-card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 border-b border-slate-200 font-mono text-[10px] uppercase tracking-wider text-surface-600">
                                <tr>
                                    <th className="px-6 py-3.5 text-left">Job Title</th>
                                    <th className="px-6 py-3.5 text-left">Company</th>
                                    <th className="px-6 py-3.5 text-left">Location</th>
                                    <th className="px-6 py-3.5 text-left">Type</th>
                                    <th className="px-6 py-3.5 text-left">Status</th>
                                    <th className="px-6 py-3.5 text-left">Posted</th>
                                    <th className="px-6 py-3.5 text-right">View</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {jobs.map((job) => (
                                    <tr key={job.id} className="hover:bg-blue-50/40 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-surface-900">{job.title}</td>
                                        <td className="px-6 py-4 text-surface-700">{job.company?.name || 'N/A'}</td>
                                        <td className="px-6 py-4 text-surface-700">{job.location}</td>
                                        <td className="px-6 py-4">
                                            <span className="badge-primary">{job.job_type?.replace('_', ' ')}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={job.is_active ? 'badge-success' : 'badge-danger'}>
                                                {job.is_active ? 'Active' : 'Closed'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-mono text-[11px] text-surface-500">
                                            {new Date(job.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link
                                                to={`/jobs/${job.id}`}
                                                className="p-2 rounded-lg text-primary-600 hover:bg-blue-50 inline-flex"
                                            >
                                                <HiEye className="w-4 h-4" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
