import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    HiHome, HiBriefcase, HiDocumentText, HiUser,
    HiPlusCircle, HiUsers, HiChartBar, HiCog6Tooth,
    HiXMark, HiBuildingOffice2,
} from 'react-icons/hi2';

const candidateLinks = [
    { to: '/jobs', icon: HiBriefcase, label: 'Browse Jobs' },
    { to: '/applications', icon: HiDocumentText, label: 'My Applications' },
    { to: '/profile', icon: HiUser, label: 'My Profile' },
];

const recruiterLinks = [
    { to: '/recruiter', icon: HiHome, label: 'Dashboard' },
    { to: '/recruiter/post-job', icon: HiPlusCircle, label: 'Post a Job' },
    { to: '/recruiter/companies', icon: HiBuildingOffice2, label: 'My Companies' },
    { to: '/jobs', icon: HiBriefcase, label: 'Browse Jobs' },
];

const adminLinks = [
    { to: '/admin', icon: HiChartBar, label: 'Analytics' },
    { to: '/admin/users', icon: HiUsers, label: 'Manage Users' },
    { to: '/admin/jobs', icon: HiBriefcase, label: 'Manage Jobs' },
];

export default function Sidebar({ isOpen, onClose }) {
    const { user } = useAuth();

    const links = user?.role === 'admin' ? adminLinks
        : user?.role === 'recruiter' ? recruiterLinks
            : candidateLinks;

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
          fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64 
          glass-card rounded-none border-t-0 border-l-0 border-b-0
          transform transition-transform duration-300 ease-out
          lg:translate-x-0 lg:static lg:h-auto lg:min-h-[calc(100vh-4rem)]
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
            >
                <div className="flex flex-col h-full p-4">
                    {/* Mobile close button */}
                    <button
                        onClick={onClose}
                        className="lg:hidden self-end p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 mb-2"
                    >
                        <HiXMark className="w-5 h-5" />
                    </button>

                    {/* Navigation Links */}
                    <nav className="flex-1 space-y-1">
                        {links.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                onClick={onClose}
                                end={link.to === '/recruiter' || link.to === '/admin'}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                                        ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 shadow-sm'
                                        : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 hover:text-surface-900 dark:hover:text-surface-200'
                                    }`
                                }
                            >
                                <link.icon className="w-5 h-5 flex-shrink-0" />
                                {link.label}
                            </NavLink>
                        ))}
                    </nav>

                    {/* Bottom section */}
                    <div className="pt-4 border-t border-surface-200 dark:border-surface-700">
                        <div className="px-4 py-3 rounded-xl bg-gradient-to-r from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20">
                            <p className="text-xs font-semibold text-primary-600 dark:text-primary-400">WorkNest Pro</p>
                            <p className="text-xs text-surface-500 mt-0.5">Upgrade for more features</p>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
