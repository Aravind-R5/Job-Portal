import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HiBriefcase, HiEye, HiEyeSlash } from 'react-icons/hi2';

export default function Register() {
    const [form, setForm] = useState({
        username: '', email: '', first_name: '', last_name: '',
        password: '', password2: '', role: 'candidate',
    });
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const user = await register(form);
            const dest = user.role === 'recruiter' ? '/recruiter' : '/jobs';
            navigate(dest);
        } catch {
            // toast handled in context
        } finally {
            setLoading(false);
        }
    };

    const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-surface-900 dark:via-surface-900 dark:to-primary-900/20">
            <div className="absolute top-20 right-10 w-72 h-72 bg-accent-400/10 rounded-full blur-3xl" />
            <div className="absolute bottom-10 left-10 w-80 h-80 bg-primary-400/10 rounded-full blur-3xl" />

            <div className="relative w-full max-w-md animate-slide-up">
                <div className="glass-card p-8">
                    <div className="flex flex-col items-center mb-8">
                        <img src="/images/logo.svg" alt="WorkNest" className="w-14 h-14 rounded-2xl mx-auto" />
                        <h1 className="text-2xl font-extrabold">Create account</h1>
                        <p className="text-surface-500 dark:text-surface-400 text-sm mt-1">Join WorkNest today</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Role selector */}
                        <div className="flex rounded-xl border border-surface-200 dark:border-surface-700 overflow-hidden">
                            {['candidate', 'recruiter'].map((role) => (
                                <button
                                    key={role}
                                    type="button"
                                    onClick={() => setForm({ ...form, role })}
                                    className={`flex-1 py-2.5 text-sm font-semibold transition-all ${form.role === role
                                        ? 'bg-primary-500 text-white'
                                        : 'bg-white dark:bg-surface-800 text-surface-500 hover:bg-surface-50 dark:hover:bg-surface-700'
                                        }`}
                                >
                                    {role === 'candidate' ? '🎯 Candidate' : '🏢 Recruiter'}
                                </button>
                            ))}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="input-label">First Name</label>
                                <input type="text" className="input-field" placeholder="John" value={form.first_name} onChange={update('first_name')} required />
                            </div>
                            <div>
                                <label className="input-label">Last Name</label>
                                <input type="text" className="input-field" placeholder="Doe" value={form.last_name} onChange={update('last_name')} required />
                            </div>
                        </div>

                        <div>
                            <label className="input-label">Username</label>
                            <input type="text" className="input-field" placeholder="johndoe" value={form.username} onChange={update('username')} required />
                        </div>

                        <div>
                            <label className="input-label">Email</label>
                            <input type="email" className="input-field" placeholder="john@example.com" value={form.email} onChange={update('email')} required />
                        </div>

                        <div>
                            <label className="input-label">Password</label>
                            <div className="relative">
                                <input
                                    type={showPw ? 'text' : 'password'}
                                    className="input-field pr-12"
                                    placeholder="Min 8 characters"
                                    value={form.password}
                                    onChange={update('password')}
                                    required
                                />
                                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-surface-400 hover:text-surface-600">
                                    {showPw ? <HiEyeSlash className="w-5 h-5" /> : <HiEye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="input-label">Confirm Password</label>
                            <input type="password" className="input-field" placeholder="Repeat password" value={form.password2} onChange={update('password2')} required />
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full py-3 disabled:opacity-60">
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : 'Create Account'}
                        </button>
                    </form>

                    <p className="text-center text-sm text-surface-500 mt-6">
                        Already have an account?{' '}
                        <Link to="/login" className="font-semibold text-primary-600 dark:text-primary-400 hover:underline">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
