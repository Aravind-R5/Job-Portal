import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HiBriefcase, HiEye, HiEyeSlash } from 'react-icons/hi2';

export default function Login() {
    const [form, setForm] = useState({ username: '', password: '' });
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const user = await login(form.username, form.password);
            const dest = user.role === 'admin' ? '/admin'
                : user.role === 'recruiter' ? '/recruiter'
                    : '/jobs';
            navigate(dest);
        } catch {
            // toast handled in context
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-surface-900 dark:via-surface-900 dark:to-primary-900/20">
            <div className="absolute top-20 left-10 w-72 h-72 bg-primary-400/10 rounded-full blur-3xl" />
            <div className="absolute bottom-10 right-10 w-80 h-80 bg-accent-400/10 rounded-full blur-3xl" />

            <div className="relative w-full max-w-md animate-slide-up">
                <div className="glass-card p-8">
                    {/* Logo */}
                    <div className="flex flex-col items-center mb-8">
                        <img src="/images/logo.svg" alt="WorkNest" className="w-14 h-14 rounded-2xl mx-auto" />
                        <h1 className="text-2xl font-extrabold">Welcome back</h1>
                        <p className="text-surface-500 dark:text-surface-400 text-sm mt-1">Sign in to your WorkNest account</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="input-label">Username</label>
                            <input
                                type="text"
                                className="input-field"
                                placeholder="Enter your username"
                                value={form.username}
                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label className="input-label">Password</label>
                            <div className="relative">
                                <input
                                    type={showPw ? 'text' : 'password'}
                                    className="input-field pr-12"
                                    placeholder="Enter your password"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPw(!showPw)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-surface-400 hover:text-surface-600"
                                >
                                    {showPw ? <HiEyeSlash className="w-5 h-5" /> : <HiEye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full py-3 disabled:opacity-60"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : 'Sign In'}
                        </button>
                    </form>

                    <p className="text-center text-sm text-surface-500 mt-6">
                        Don&apos;t have an account?{' '}
                        <Link to="/register" className="font-semibold text-primary-600 dark:text-primary-400 hover:underline">
                            Create one
                        </Link>
                    </p>
                </div>

                {/* Demo accounts hint */}
                <div className="glass-card p-4 mt-4">
                    <p className="text-xs font-semibold text-surface-500 mb-3">Demo Accounts <span className="font-normal text-surface-400">— Click to autofill</span></p>
                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { role: 'Admin', user: 'admin', pass: 'admin123', color: 'border-red-400' },
                            { role: 'Recruiter', user: 'recruiter1', pass: 'recruiter123', color: 'border-primary-400' },
                            { role: 'Candidate', user: 'candidate1', pass: 'candidate123', color: 'border-emerald-400' },
                        ].map((acc) => (
                            <button
                                key={acc.role}
                                type="button"
                                onClick={() => setForm({ username: acc.user, password: acc.pass })}
                                className={`text-left border-l-2 ${acc.color} pl-3 py-1.5 rounded-r-lg hover:bg-surface-100 dark:hover:bg-surface-700/50 transition-colors cursor-pointer`}
                            >
                                <p className="text-xs font-bold text-surface-700 dark:text-surface-300">{acc.role}</p>
                                <p className="text-[11px] text-surface-400 mt-0.5">{acc.user}</p>
                                <p className="text-[11px] text-surface-400">{acc.pass}</p>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
