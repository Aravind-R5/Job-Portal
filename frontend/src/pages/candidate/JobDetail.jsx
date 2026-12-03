import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobService, applicationService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { useSpatial } from '../../context/SpatialContext';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import {
    HiMapPin,
    HiCurrencyDollar,
    HiClock,
    HiBriefcase,
    HiArrowLeft,
    HiPaperAirplane,
    HiBuildingOffice2,
    HiGlobeAlt,
    HiUserGroup,
} from 'react-icons/hi2';

export default function JobDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, isCandidate } = useAuth();
    const { setFocusedJobId } = useSpatial();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showApply, setShowApply] = useState(false);
    const [applying, setApplying] = useState(false);
    const [resume, setResume] = useState(null);
    const [coverLetter, setCoverLetter] = useState('');

    useEffect(() => {
        setFocusedJobId(Number(id));
        const fetchJob = async () => {
            try {
                const data = await jobService.getJobById(id);
                setJob(data);
            } catch {
                toast.error('Job not found');
                navigate('/jobs');
            } finally {
                setLoading(false);
            }
        };
        fetchJob();
        return () => setFocusedJobId(null);
    }, [id, navigate, setFocusedJobId]);

    const handleApply = async (e) => {
        e.preventDefault();
        if (!resume) {
            toast.error('Please upload your resume');
            return;
        }
        setApplying(true);
        try {
            await applicationService.applyForJob({ jobId: id, resume, coverLetter });
            toast.success('Application submitted successfully!');
            setShowApply(false);
            setJob({ ...job, has_applied: true });
        } catch (error) {
            const msg =
                error.response?.data?.non_field_errors?.[0] ||
                error.response?.data?.detail ||
                'Failed to apply. Please try again.';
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
            <button onClick={() => navigate(-1)} className="btn-ghost mb-5">
                <HiArrowLeft className="w-4 h-4" /> Back
            </button>

            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="glass-card p-8 animate-fade-in">
                        <div className="flex items-start gap-4 mb-6">
                            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center flex-shrink-0">
                                {company.logo ? (
                                    <img src={company.logo} alt={company.name} className="w-10 h-10 rounded-xl object-cover" />
                                ) : (
                                    <HiBriefcase className="w-7 h-7 text-primary-500" />
                                )}
                            </div>
                            <div>
                                <p className="font-mono text-[11px] uppercase tracking-wider text-primary-600 font-semibold mb-1">
                                    Position #{job.id}
                                </p>
                                <h1 className="font-display text-3xl font-extrabold text-surface-900 mb-1">
                                    {job.title}
                                </h1>
                                <p className="text-surface-600 text-sm font-medium">{company.name}</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                            <span className="badge-primary">
                                <HiMapPin className="w-3.5 h-3.5 mr-1" />
                                {job.location}
                            </span>
                            <span className="badge-info">
                                <HiBriefcase className="w-3.5 h-3.5 mr-1" />
                                {job.job_type?.replace('_', ' ')}
                            </span>
                            <span className="badge-warning">
                                <HiClock className="w-3.5 h-3.5 mr-1" />
                                {job.experience_level}
                            </span>
                            {(job.salary_min || job.salary_max) && (
                                <span className="badge-success">
                                    <HiCurrencyDollar className="w-3.5 h-3.5 mr-1" />
                                    {job.salary_min && `₹${job.salary_min.toLocaleString('en-IN')}`}
                                    {job.salary_min && job.salary_max && ' – '}
                                    {job.salary_max && `₹${job.salary_max.toLocaleString('en-IN')}`}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="glass-card p-8 animate-fade-in">
                        <h2 className="font-display text-lg font-bold text-surface-900 mb-4">Job Description</h2>
                        <p className="text-surface-700 whitespace-pre-line leading-relaxed">{job.description}</p>
                    </div>

                    {job.requirements && (
                        <div className="glass-card p-8 animate-fade-in">
                            <h2 className="font-display text-lg font-bold text-surface-900 mb-4">Requirements</h2>
                            <p className="text-surface-700 whitespace-pre-line leading-relaxed">{job.requirements}</p>
                        </div>
                    )}

                    {job.responsibilities && (
                        <div className="glass-card p-8 animate-fade-in">
                            <h2 className="font-display text-lg font-bold text-surface-900 mb-4">Responsibilities</h2>
                            <p className="text-surface-700 whitespace-pre-line leading-relaxed">{job.responsibilities}</p>
                        </div>
                    )}
                </div>

                <div className="space-y-6">
                    <div className="glass-card p-6 animate-slide-in-right">
                        {isAuthenticated && isCandidate ? (
                            job.has_applied ? (
                                <div className="text-center py-2">
                                    <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-3">
                                        <HiPaperAirplane className="w-6 h-6 text-emerald-600" />
                                    </div>
                                    <p className="font-semibold text-emerald-700">Already Applied</p>
                                    <p className="text-xs text-surface-600 mt-1">
                                        Check your applications for status updates
                                    </p>
                                </div>
                            ) : (
                                <button onClick={() => setShowApply(true)} className="btn-accent w-full py-3 rounded-xl">
                                    <HiPaperAirplane className="w-5 h-5" /> Apply Now
                                </button>
                            )
                        ) : (
                            <button onClick={() => navigate('/login')} className="btn-primary w-full py-3 rounded-xl">
                                Sign in to Apply
                            </button>
                        )}
                    </div>

                    <div className="glass-card p-6 animate-slide-in-right">
                        <h3 className="font-display font-bold text-surface-900 mb-4">About the Company</h3>
                        <div className="space-y-3 text-sm text-surface-700">
                            <div className="flex items-center gap-2.5">
                                <HiBuildingOffice2 className="w-4 h-4 text-primary-500" />
                                <span className="font-medium text-surface-900">{company.name}</span>
                            </div>
                            {company.industry && (
                                <div className="flex items-center gap-2.5">
                                    <HiBriefcase className="w-4 h-4 text-primary-500" />
                                    <span>{company.industry}</span>
                                </div>
                            )}
                            {company.location && (
                                <div className="flex items-center gap-2.5">
                                    <HiMapPin className="w-4 h-4 text-accent-500" />
                                    <span>{company.location}</span>
                                </div>
                            )}
                            {company.website && (
                                <div className="flex items-center gap-2.5">
                                    <HiGlobeAlt className="w-4 h-4 text-primary-500" />
                                    <a
                                        href={company.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary-600 hover:underline font-medium"
                                    >
                                        Website
                                    </a>
                                </div>
                            )}
                            {company.size && (
                                <div className="flex items-center gap-2.5">
                                    <HiUserGroup className="w-4 h-4 text-primary-500" />
                                    <span>{company.size} employees</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {job.skills && (
                        <div className="glass-card p-6 animate-slide-in-right">
                            <h3 className="font-display font-bold text-surface-900 mb-4">Required Skills</h3>
                            <div className="flex flex-wrap gap-2">
                                {job.skills.split(',').map((skill, i) => (
                                    <span key={i} className="badge-primary">
                                        {skill.trim()}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <Modal isOpen={showApply} onClose={() => setShowApply(false)} title="Apply for this position">
                <form onSubmit={handleApply} className="space-y-4">
                    <div>
                        <label className="input-label">Resume (PDF) *</label>
                        <input
                            type="file"
                            accept=".pdf"
                            onChange={(e) => setResume(e.target.files[0])}
                            className="input-field file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-primary-600 file:font-semibold file:text-xs file:cursor-pointer"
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
                        <button type="button" onClick={() => setShowApply(false)} className="btn-secondary">
                            Cancel
                        </button>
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
