import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { HiBriefcase, HiTrash, HiEye } from 'react-icons/hi2';

export default function ManageJobs() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchJobs = async () => {
        try {
            const res = await api.get('/jobs/');
            setJobs(res.data.results || res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchJobs(); }, []);

    return (
        <div className="page-container">
            <h1 className="text-3xl font-extrabold mb-6">
                Manage <span className="gradient-text">Jobs</span>
            </h1>

            {loading ? (
                <TableSkeleton rows={6} cols={5} />
            ) : jobs.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <HiBriefcase className="w-12 h-12 text-surface-300 mx-auto mb-4" />
                    <p className="text-lg font-semibold">No jobs found</p>
                </div>
            ) : (
                <div className="glass-card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-surface-50 dark:bg-surface-800/50">
                                <tr>
                                    <th className="px-6 py-3 text-left font-semibold text-surface-500">Job Title</th>
                                    <th className="px-6 py-3 text-left font-semibold text-surface-500">Company</th>
                                    <th className="px-6 py-3 text-left font-semibold text-surface-500">Location</th>
                                    <th className="px-6 py-3 text-left font-semibold text-surface-500">Type</th>
                                    <th className="px-6 py-3 text-left font-semibold text-surface-500">Status</th>
                                    <th className="px-6 py-3 text-left font-semibold text-surface-500">Posted</th>
                                    <th className="px-6 py-3 text-right font-semibold text-surface-500">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
                                {jobs.map((job) => (
                                    <tr key={job.id} className="hover:bg-surface-50 dark:hover:bg-surface-800/30 transition-colors">
                                        <td className="px-6 py-4 font-semibold">{job.title}</td>
                                        <td className="px-6 py-4 text-surface-500">{job.company?.name || 'N/A'}</td>
                                        <td className="px-6 py-4 text-surface-500">{job.location}</td>
                                        <td className="px-6 py-4">
                                            <span className="badge-primary">{job.job_type?.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={job.is_active ? 'badge-success' : 'badge-danger'}>
                                                {job.is_active ? 'Active' : 'Closed'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-surface-400 text-xs">
                                            {new Date(job.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link to={`/jobs/${job.id}`} className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 inline-flex">
                                                <HiEye className="w-4 h-4 text-surface-500" />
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
