import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { HiPlusCircle } from 'react-icons/hi2';

export default function PostJob() {
    const navigate = useNavigate();
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        title: '', description: '', requirements: '', responsibilities: '',
        company: '', location: '', job_type: 'full_time', experience_level: 'mid',
        salary_min: '', salary_max: '', skills: '', deadline: '',
    });

    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const res = await api.get('/jobs/companies/');
                const list = res.data.results || res.data;
                setCompanies(list);
                if (list.length > 0) setForm((f) => ({ ...f, company: list[0].id }));
            } catch (err) {
                console.error('Failed to fetch companies:', err);
            }
        };
        fetchCompanies();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = { ...form };
            if (!data.salary_min) delete data.salary_min;
            if (!data.salary_max) delete data.salary_max;
            if (!data.deadline) delete data.deadline;

            await api.post('/jobs/recruiter/', data);
            toast.success('Job posted successfully!');
            navigate('/recruiter');
        } catch (error) {
            const msg = error.response?.data?.detail || Object.values(error.response?.data || {}).flat()[0] || 'Failed to post job';
            toast.error(typeof msg === 'string' ? msg : 'Failed to post job');
        } finally {
            setLoading(false);
        }
    };

    const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    return (
        <div className="page-container max-w-3xl">
            <h1 className="text-3xl font-extrabold mb-2">
                Post a <span className="gradient-text">New Job</span>
            </h1>
            <p className="text-surface-500 dark:text-surface-400 mb-6">Fill in the details to create a new listing</p>

            {companies.length === 0 ? (
                <div className="glass-card p-8 text-center">
                    <p className="font-semibold mb-2">No companies found</p>
                    <p className="text-surface-500 text-sm mb-4">You need to create a company first before posting jobs.</p>
                    <button onClick={() => navigate('/recruiter/companies')} className="btn-primary">
                        Create Company
                    </button>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="glass-card p-6 space-y-4">
                        <div>
                            <label className="input-label">Job Title *</label>
                            <input type="text" className="input-field" placeholder="e.g. Senior React Developer" value={form.title} onChange={update('title')} required />
                        </div>

                        <div>
                            <label className="input-label">Company *</label>
                            <select className="input-field" value={form.company} onChange={update('company')} required>
                                {companies.map((c) => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">Location *</label>
                                <input type="text" className="input-field" placeholder="e.g. San Francisco, CA" value={form.location} onChange={update('location')} required />
                            </div>
                            <div>
                                <label className="input-label">Job Type</label>
                                <select className="input-field" value={form.job_type} onChange={update('job_type')}>
                                    <option value="full_time">Full Time</option>
                                    <option value="part_time">Part Time</option>
                                    <option value="contract">Contract</option>
                                    <option value="internship">Internship</option>
                                    <option value="remote">Remote</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-4">
                            <div>
                                <label className="input-label">Experience Level</label>
                                <select className="input-field" value={form.experience_level} onChange={update('experience_level')}>
                                    <option value="entry">Entry Level</option>
                                    <option value="mid">Mid Level</option>
                                    <option value="senior">Senior Level</option>
                                    <option value="lead">Lead</option>
                                    <option value="executive">Executive</option>
                                </select>
                            </div>
                            <div>
                                <label className="input-label">Min Salary (₹)</label>
                                <input type="number" className="input-field" placeholder="e.g. 800000" value={form.salary_min} onChange={update('salary_min')} />
                            </div>
                            <div>
                                <label className="input-label">Max Salary (₹)</label>
                                <input type="number" className="input-field" placeholder="e.g. 1500000" value={form.salary_max} onChange={update('salary_max')} />
                            </div>
                        </div>

                        <div>
                            <label className="input-label">Skills (Comma-Separated)</label>
                            <input type="text" className="input-field" placeholder="React, Node.js, PostgreSQL" value={form.skills} onChange={update('skills')} />
                        </div>

                        <div>
                            <label className="input-label">Deadline</label>
                            <input type="date" className="input-field" value={form.deadline} onChange={update('deadline')} />
                        </div>
                    </div>

                    <div className="glass-card p-6 space-y-4">
                        <div>
                            <label className="input-label">Description *</label>
                            <textarea className="input-field h-32 resize-none" value={form.description} onChange={update('description')} required />
                        </div>
                        <div>
                            <label className="input-label">Requirements</label>
                            <textarea className="input-field h-24 resize-none" value={form.requirements} onChange={update('requirements')} />
                        </div>
                        <div>
                            <label className="input-label">Responsibilities</label>
                            <textarea className="input-field h-24 resize-none" value={form.responsibilities} onChange={update('responsibilities')} />
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <>
                                <HiPlusCircle className="w-5 h-5" /> Publish Job
                            </>
                        )}
                    </button>
                </form>
            )}
        </div>
    );
}
