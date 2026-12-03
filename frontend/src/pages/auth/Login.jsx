import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HiEye, HiEyeSlash, HiGlobeAlt } from 'react-icons/hi2';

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
            const dest = user.role === 'admin' ? '/admin' : user.role === 'recruiter' ? '/recruiter' : '/jobs';
            navigate(dest);
        } catch {
            // toast handled in context
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center px-4 sm:px-6 lg:px-10 pt-24 pb-12">
            <div className="w-full grid lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 animate-slide-up">
                    <div className="glass-card p-8">
                        <div className="flex items-center justify-between mb-6">
                            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-primary-600 font-semibold">
                                <HiGlobeAlt className="w-4 h-4" />
                                Sign In
                            </div>
                            <Link
                                to="/3d-preview"
                                className="font-mono text-[11px] text-surface-600 hover:text-primary-600"
                            >
                                3D Map →
                            </Link>
                        </div>

                        <h1 className="font-display text-3xl font-extrabold text-surface-900 mb-1">Welcome back</h1>
                        <p className="text-sm text-surface-600 mb-7">Sign in to your WorkNest workspace</p>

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
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-surface-500 hover:text-surface-900"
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
                                ) : (
                                    'Sign In'
                                )}
                            </button>
                        </form>

                        <p className="text-center text-sm text-surface-600 mt-6">
                            Don&apos;t have an account?{' '}
                            <Link to="/register" className="font-semibold text-primary-600 hover:underline">
                                Create one
                            </Link>
                        </p>
                    </div>

                    <div className="glass-card p-4 mt-4">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-surface-600 font-semibold mb-3">
                            Demo Accounts — Click to autofill
                        </p>
                        <div className="grid grid-cols-3 gap-2.5">
                            {[
                                { role: 'Admin', user: 'admin', pass: 'admin123', border: 'border-rose-400' },
                                { role: 'Recruiter', user: 'recruiter1', pass: 'recruiter123', border: 'border-primary-500' },
                                { role: 'Candidate', user: 'candidate1', pass: 'candidate123', border: 'border-emerald-500' },
                            ].map((acc) => (
                                <button
                                    key={acc.role}
                                    type="button"
                                    onClick={() => setForm({ username: acc.user, password: acc.pass })}
                                    className={`text-left border-l-2 ${acc.border} pl-3 py-1.5 rounded-r-lg bg-slate-50 hover:bg-slate-100 transition-colors`}
                                >
                                    <p className="text-xs font-bold text-surface-900">{acc.role}</p>
                                    <p className="font-mono text-[10px] text-surface-600 mt-0.5">{acc.user}</p>
                                    <p className="font-mono text-[10px] text-surface-500">{acc.pass}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
