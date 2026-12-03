import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    HiArrowRightOnRectangle,
    HiBars3,
    HiGlobeAlt,
    HiXMark,
} from 'react-icons/hi2';

const candidateLinks = [
    { to: '/jobs', label: 'Browse Jobs' },
    { to: '/applications', label: 'My Applications' },
    { to: '/profile', label: 'Profile' },
    { to: '/3d-preview', label: '3D Map' },
];

const recruiterLinks = [
    { to: '/recruiter', label: 'Dashboard', end: true },
    { to: '/recruiter/post-job', label: 'Post Job' },
    { to: '/recruiter/companies', label: 'Companies' },
    { to: '/jobs', label: 'Browse Jobs' },
    { to: '/3d-preview', label: '3D Map' },
];

const adminLinks = [
    { to: '/admin', label: 'Analytics', end: true },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/jobs', label: 'Jobs' },
    { to: '/3d-preview', label: '3D Map' },
];

const publicLinks = [
    { to: '/jobs', label: 'Browse Jobs' },
    { to: '/3d-preview', label: 'Interactive Map' },
];

export default function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();

    const navLinks = !isAuthenticated
        ? publicLinks
        : user?.role === 'admin'
            ? adminLinks
            : user?.role === 'recruiter'
                ? recruiterLinks
                : candidateLinks;

    const handleLogout = () => {
        logout();
        setMobileOpen(false);
        navigate('/login');
    };

    return (
        <header className="fixed top-3 left-0 right-0 z-40 px-4 sm:px-6 lg:px-8 pointer-events-none">
            <div className="w-full pointer-events-auto">
                <div className="flex items-center justify-between gap-4 px-5 py-2.5 rounded-2xl bg-white/88 backdrop-blur-xl border border-slate-200/90 shadow-glass">
                    {/* Brand */}
                    <Link to="/" className="flex items-center gap-2.5 group">
                        <span className="w-9 h-9 rounded-xl bg-primary-500 text-white flex items-center justify-center shadow-[0_6px_16px_rgba(37,99,235,0.28)] group-hover:bg-primary-600 transition-colors">
                            <HiGlobeAlt className="w-5 h-5" />
                        </span>
                        <div>
                            <span className="font-display font-extrabold tracking-tight text-lg text-surface-900">
                                Work<span className="text-primary-500">Nest</span>
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-1.5">
                        {navLinks.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                end={link.end}
                                className={({ isActive }) =>
                                    `px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                                        isActive
                                            ? 'bg-primary-50 text-primary-600 border border-primary-200'
                                            : 'text-surface-700 hover:text-surface-900 hover:bg-slate-100/80 border border-transparent'
                                    }`
                                }
                            >
                                {link.label}
                            </NavLink>
                        ))}
                    </nav>

                    {/* Right Controls */}
                    <div className="flex items-center gap-2.5">
                        {isAuthenticated ? (
                            <div className="hidden sm:flex items-center gap-2">
                                <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200">
                                    <span className="w-7 h-7 rounded-lg bg-primary-500 text-white flex items-center justify-center text-xs font-bold">
                                        {(user.first_name?.[0] || user.username[0]).toUpperCase()}
                                    </span>
                                    <div className="leading-tight">
                                        <p className="text-xs font-bold text-surface-900">
                                            {user.first_name || user.username}
                                        </p>
                                        <p className="font-mono text-[10px] uppercase tracking-wider text-primary-600">
                                            {user.role}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="px-3 py-2 rounded-xl text-xs font-semibold text-surface-700 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition-colors flex items-center gap-1.5"
                                >
                                    <HiArrowRightOnRectangle className="w-4 h-4" />
                                    <span className="hidden lg:inline">Logout</span>
                                </button>
                            </div>
                        ) : (
                            <div className="hidden sm:flex items-center gap-2">
                                <Link
                                    to="/login"
                                    className="px-4 py-2 rounded-xl text-sm font-semibold text-surface-700 hover:text-surface-900 hover:bg-slate-100 transition-colors"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    to="/register"
                                    className="px-4 py-2 rounded-xl text-sm font-semibold bg-accent-500 text-white shadow-[0_6px_18px_rgba(239,68,68,0.25)] hover:bg-accent-600 transition-colors"
                                >
                                    Get Started
                                </Link>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => setMobileOpen((v) => !v)}
                            className="md:hidden p-2 rounded-xl bg-slate-100 border border-slate-200 text-surface-800"
                            aria-label="Toggle navigation"
                        >
                            {mobileOpen ? <HiXMark className="w-5 h-5" /> : <HiBars3 className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Drawer */}
                {mobileOpen && (
                    <div className="md:hidden mt-2 p-3 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200 shadow-glass-lg space-y-1.5">
                        {navLinks.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                end={link.end}
                                onClick={() => setMobileOpen(false)}
                                className={({ isActive }) =>
                                    `block px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                                        isActive
                                            ? 'bg-primary-50 text-primary-600 border border-primary-200'
                                            : 'text-surface-700 hover:bg-slate-100'
                                    }`
                                }
                            >
                                {link.label}
                            </NavLink>
                        ))}
                        <div className="pt-2 border-t border-slate-200 flex items-center justify-end gap-2">
                            {isAuthenticated ? (
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700"
                                >
                                    Logout
                                </button>
                            ) : (
                                <div className="flex gap-2">
                                    <Link
                                        to="/login"
                                        onClick={() => setMobileOpen(false)}
                                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-surface-700"
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        to="/register"
                                        onClick={() => setMobileOpen(false)}
                                        className="px-3 py-1.5 rounded-lg bg-accent-500 text-white text-xs font-semibold"
                                    >
                                        Get Started
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}
