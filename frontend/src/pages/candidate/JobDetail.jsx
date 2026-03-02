import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import {
    HiMapPin, HiCurrencyDollar, HiClock, HiBriefcase,
    HiArrowLeft, HiPaperAirplane, HiBuildingOffice2,
    HiGlobeAlt, HiUserGroup,
} from 'react-icons/hi2';

export default function JobDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, isCandidate } = useAuth();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showApply, setShowApply] = useState(false);
    const [applying, setApplying] = useState(false);
    const [resume, setResume] = useState(null);
    const [coverLetter, setCoverLetter] = useState('');

    useEffect(() => {
        const fetchJob = async () => {
            try {
                const res = await api.get(`/jobs/${id}/`);
                setJob(res.data);
            } catch {
                toast.error('Job not found');
                navigate('/jobs');
            } finally {
                setLoading(false);
            }
        };
        fetchJob();
    }, [id]);

    const handleApply = async (e) => {
        e.preventDefault();
        if (!resume) {
            toast.error('Please upload your resume');
            return;
        }
        setApplying(true);
        try {
            const formData = new FormData();
            formData.append('job', id);
            formData.append('resume', resume);
            if (coverLetter) formData.append('cover_letter', coverLetter);

            await api.post('/jobs/apply/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            toast.success('Application submitted successfully!');
            setShowApply(false);
            setJob({ ...job, has_applied: true });
        } catch (error) {
            const msg = error.response?.data?.non_field_errors?.[0]
                || error.response?.data?.detail
                || 'Failed to apply. Please try again.';
            toast.error(msg);
        } finally {
            setApplying(false);
        }
    };

    if (loading) {
        return (
            <div className="page-container">
                <div className="glass-card p-8">
                    <div className="skeleton h-8 w-2/3 mb-4" />
                    <div className="skeleton h-5 w-1/3 mb-6" />
                    <div className="skeleton h-4 w-full mb-2" />
                    <div className="skeleton h-4 w-full mb-2" />
                    <div className="skeleton h-4 w-3/4" />
                </div>
            </div>
        );
    }

    if (!job) return null;
    const company = job.company || {};

    return (
        <div className="page-container">
            <button onClick={() => navigate(-1)} className="btn-ghost mb-4">
                <HiArrowLeft className="w-5 h-5" /> Back
            </button>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Job Header */}
                    <div className="glass-card p-8 animate-fade-in">
                        <div className="flex items-start gap-4 mb-6">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900/30 dark:to-accent-900/30 flex items-center justify-center flex-shrink-0">
                                {company.logo ? (
                                    <img src={company.logo} alt={company.name} className="w-10 h-10 rounded-xl object-cover" />
                                ) : (
                                    <HiBriefcase className="w-8 h-8 text-primary-500" />
                                )}
                            </div>
                            <div>
                                <h1 className="text-2xl font-extrabold mb-1">{job.title}</h1>
                                <p className="text-surface-500 dark:text-surface-400">{company.name}</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-4 text-sm text-surface-500 dark:text-surface-400">
                            <span className="flex items-center gap-1.5"><HiMapPin className="w-4 h-4" />{job.location}</span>
                            <span className="flex items-center gap-1.5"><HiBriefcase className="w-4 h-4" />{job.job_type?.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</span>
                            <span className="flex items-center gap-1.5"><HiClock className="w-4 h-4" />{job.experience_level?.charAt(0).toUpperCase() + job.experience_level?.slice(1)}</span>
                            {(job.salary_min || job.salary_max) && (
                                <span className="flex items-center gap-1.5">
                                    <HiCurrencyDollar className="w-4 h-4" />
                                    {job.salary_min && `₹${job.salary_min.toLocaleString('en-IN')}`}
                                    {job.salary_min && job.salary_max && ' - '}
                                    {job.salary_max && `₹${job.salary_max.toLocaleString('en-IN')}`}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Description */}
                    <div className="glass-card p-8 animate-fade-in">
                        <h2 className="text-lg font-bold mb-4">Job Description</h2>
                        <p className="text-surface-600 dark:text-surface-300 whitespace-pre-line leading-relaxed">{job.description}</p>
                    </div>

                    {job.requirements && (
                        <div className="glass-card p-8 animate-fade-in">
                            <h2 className="text-lg font-bold mb-4">Requirements</h2>
                            <p className="text-surface-600 dark:text-surface-300 whitespace-pre-line leading-relaxed">{job.requirements}</p>
                        </div>
                    )}

                    {job.responsibilities && (
                        <div className="glass-card p-8 animate-fade-in">
                            <h2 className="text-lg font-bold mb-4">Responsibilities</h2>
                            <p className="text-surface-600 dark:text-surface-300 whitespace-pre-line leading-relaxed">{job.responsibilities}</p>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Apply Button */}
                    <div className="glass-card p-6 animate-slide-in-right">
                        {isAuthenticated && isCandidate ? (
                            job.has_applied ? (
                                <div className="text-center">
                                    <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-3">
                                        <HiPaperAirplane className="w-6 h-6 text-emerald-500" />
                                    </div>
                                    <p className="font-semibold text-emerald-600 dark:text-emerald-400">Already Applied</p>
                                    <p className="text-xs text-surface-500 mt-1">Check your applications for status updates</p>
                                </div>
                            ) : (
                                <button onClick={() => setShowApply(true)} className="btn-primary w-full py-3">
                                    <HiPaperAirplane className="w-5 h-5" /> Apply Now
                                </button>
                            )
                        ) : (
                            <button onClick={() => navigate('/login')} className="btn-primary w-full py-3">
                                Sign in to Apply
                            </button>
                        )}
                    </div>

                    {/* Company Info */}
                    <div className="glass-card p-6 animate-slide-in-right">
                        <h3 className="font-bold mb-4">About the Company</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex items-center gap-2 text-surface-600 dark:text-surface-400">
                                <HiBuildingOffice2 className="w-4 h-4" />
                                <span>{company.name}</span>
                            </div>
                            {company.industry && (
                                <div className="flex items-center gap-2 text-surface-600 dark:text-surface-400">
                                    <HiBriefcase className="w-4 h-4" />
                                    <span>{company.industry}</span>
                                </div>
                            )}
                            {company.location && (
                                <div className="flex items-center gap-2 text-surface-600 dark:text-surface-400">
                                    <HiMapPin className="w-4 h-4" />
                                    <span>{company.location}</span>
                                </div>
                            )}
                            {company.website && (
                                <div className="flex items-center gap-2 text-surface-600 dark:text-surface-400">
                                    <HiGlobeAlt className="w-4 h-4" />
                                    <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-primary-600 dark:text-primary-400 hover:underline">Website</a>
                                </div>
                            )}
                            {company.size && (
                                <div className="flex items-center gap-2 text-surface-600 dark:text-surface-400">
                                    <HiUserGroup className="w-4 h-4" />
                                    <span>{company.size} employees</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Skills */}
                    {job.skills && (
                        <div className="glass-card p-6 animate-slide-in-right">
                            <h3 className="font-bold mb-4">Required Skills</h3>
                            <div className="flex flex-wrap gap-2">
                                {job.skills.split(',').map((skill, i) => (
                                    <span key={i} className="badge-primary">{skill.trim()}</span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Apply Modal */}
            <Modal isOpen={showApply} onClose={() => setShowApply(false)} title="Apply for this position">
                <form onSubmit={handleApply} className="space-y-4">
                    <div>
                        <label className="input-label">Resume (PDF) *</label>
                        <input
                            type="file"
                            accept=".pdf"
                            onChange={(e) => setResume(e.target.files[0])}
                            className="input-field file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary-100 file:text-primary-700 file:font-semibold hover:file:bg-primary-200 file:cursor-pointer"
                        />
                    </div>
                    <div>
                        <label className="input-label">Cover Letter (optional)</label>
                        <textarea
                            className="input-field h-32 resize-none"
                            placeholder="Tell the recruiter why you're a great fit..."
                            value={coverLetter}
                            onChange={(e) => setCoverLetter(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-3 justify-end">
                        <button type="button" onClick={() => setShowApply(false)} className="btn-secondary">Cancel</button>
                        <button type="submit" disabled={applying} className="btn-primary">
                            {applying ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <>
                                    <HiPaperAirplane className="w-4 h-4" /> Submit Application
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
