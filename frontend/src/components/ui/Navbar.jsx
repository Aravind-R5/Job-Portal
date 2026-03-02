import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { HiBars3, HiBriefcase, HiArrowRightOnRectangle, HiUser } from 'react-icons/hi2';

export default function Navbar({ onMenuToggle }) {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="sticky top-0 z-50 glass-card rounded-none border-x-0 border-t-0 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
                {/* Left */}
                <div className="flex items-center gap-3">
                    {isAuthenticated && (
                        <button
                            onClick={onMenuToggle}
                            className="lg:hidden p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                        >
                            <HiBars3 className="w-6 h-6" />
                        </button>
                    )}
                    <Link to="/" className="flex items-center gap-1.5">
                        <img src="/images/logo.svg" alt="WorkNest" className="w-9 h-9" />
                        <span className="text-xl font-bold hidden sm:block tracking-wide">
                            <span className="text-primary-600 dark:text-primary-400">WORK</span>
                            <span>NEST</span>
                        </span>
                    </Link>
                </div>

                {/* Right */}
                <div className="flex items-center gap-2">
                    <ThemeToggle />

                    {isAuthenticated ? (
                        <div className="flex items-center gap-2">
                            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-100 dark:bg-surface-800">
                                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center">
                                    <span className="text-white text-xs font-bold">
                                        {(user.first_name?.[0] || user.username[0]).toUpperCase()}
                                    </span>
                                </div>
                                <div className="text-sm">
                                    <p className="font-semibold leading-none">{user.first_name || user.username}</p>
                                    <p className="text-xs text-surface-500 capitalize">{user.role}</p>
                                </div>
                            </div>
                            <button onClick={handleLogout} className="btn-ghost text-sm">
                                <HiArrowRightOnRectangle className="w-5 h-5" />
                                <span className="hidden sm:inline">Logout</span>
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link to="/login" className="btn-ghost text-sm">Login</Link>
                            <Link to="/register" className="btn-primary text-sm">Get Started</Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
