import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HiEye, HiEyeSlash, HiGlobeAlt } from 'react-icons/hi2';

export default function Register() {
    const [form, setForm] = useState({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        password: '',
        password2: '',
        role: 'candidate',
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
        <div className="min-h-screen flex items-center px-4 sm:px-6 lg:px-10 pt-24 pb-12">
            <div className="w-full grid lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 animate-slide-up">
                    <div className="glass-card p-8">
                        <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-primary-600 font-semibold mb-4">
                            <HiGlobeAlt className="w-4 h-4" />
                            Create Account
                        </div>

                        <h1 className="font-display text-3xl font-extrabold text-surface-900 mb-1">Join WorkNest</h1>
                        <p className="text-sm text-surface-600 mb-6">Get started as a candidate or recruiter</p>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200">
                                {['candidate', 'recruiter'].map((role) => (
                                    <button
                                        key={role}
                                        type="button"
                                        onClick={() => setForm({ ...form, role })}
                                        className={`py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                                            form.role === role
                                                ? 'bg-primary-500 text-white shadow-sm'
                                                : 'text-surface-700 hover:text-surface-900'
                                        }`}
                                    >
                                        {role}
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="input-label">First Name</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        placeholder="John"
                                        value={form.first_name}
                                        onChange={update('first_name')}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="input-label">Last Name</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        placeholder="Doe"
                                        value={form.last_name}
                                        onChange={update('last_name')}
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="input-label">Username</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    placeholder="johndoe"
                                    value={form.username}
                                    onChange={update('username')}
                                    required
                                />
                            </div>

                            <div>
                                <label className="input-label">Email</label>
                                <input
                                    type="email"
                                    className="input-field"
                                    placeholder="john@example.com"
                                    value={form.email}
                                    onChange={update('email')}
                                    required
                                />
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
                                    <button
                                        type="button"
                                        onClick={() => setShowPw(!showPw)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-surface-500 hover:text-surface-900"
                                    >
                                        {showPw ? <HiEyeSlash className="w-5 h-5" /> : <HiEye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="input-label">Confirm Password</label>
                                <input
                                    type="password"
                                    className="input-field"
                                    placeholder="Repeat password"
                                    value={form.password2}
                                    onChange={update('password2')}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary w-full py-3 disabled:opacity-60"
                            >
                                {loading ? (
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    'Create Account'
                                )}
                            </button>
                        </form>

                        <p className="text-center text-sm text-surface-600 mt-6">
                            Already have an account?{' '}
                            <Link to="/login" className="font-semibold text-primary-600 hover:underline">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
