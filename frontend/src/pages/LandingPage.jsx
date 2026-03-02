import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    HiBriefcase, HiMagnifyingGlass, HiRocketLaunch,
    HiUserGroup, HiChartBar, HiShieldCheck,
    HiArrowRight, HiSparkles, HiGlobeAlt,
} from 'react-icons/hi2';

const features = [
    {
        icon: HiMagnifyingGlass,
        title: 'Smart Job Search',
        desc: 'AI-powered search with filters for location, salary, experience, and job type.',
        color: 'from-primary-500 to-primary-600',
    },
    {
        icon: HiRocketLaunch,
        title: 'One-Click Apply',
        desc: 'Upload your resume once and apply to any job instantly with a single click.',
        color: 'from-accent-500 to-accent-600',
    },
    {
        icon: HiChartBar,
        title: 'Track Applications',
        desc: 'Real-time status updates on all your applications in one beautiful dashboard.',
        color: 'from-emerald-500 to-emerald-600',
    },
    {
        icon: HiUserGroup,
        title: 'Top Companies',
        desc: 'Connect with leading companies and startups hiring in your field.',
        color: 'from-amber-500 to-amber-600',
    },
    {
        icon: HiShieldCheck,
        title: 'Recruiter Suite',
        desc: 'Post jobs, manage applicants, and find the best talent effortlessly.',
        color: 'from-sky-500 to-sky-600',
    },
    {
        icon: HiGlobeAlt,
        title: 'Remote First',
        desc: 'Find remote opportunities from companies worldwide.',
        color: 'from-rose-500 to-rose-600',
    },
];

const stats = [
    { value: '10K+', label: 'Active Jobs' },
    { value: '5K+', label: 'Companies' },
    { value: '50K+', label: 'Candidates' },
    { value: '95%', label: 'Success Rate' },
];

export default function LandingPage() {
    const { isAuthenticated, user } = useAuth();

    const dashboardLink = user?.role === 'admin' ? '/admin'
        : user?.role === 'recruiter' ? '/recruiter'
            : '/jobs';

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative overflow-hidden">
                {/* Background gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-surface-900 dark:via-surface-900 dark:to-primary-900/20" />
                <div className="absolute top-20 left-10 w-72 h-72 bg-primary-400/10 rounded-full blur-3xl" />
                <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent-400/10 rounded-full blur-3xl" />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        {/* Left: Text Content */}
                        <div className="text-center lg:text-left">
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 text-sm font-semibold mb-6 animate-fade-in">
                                <HiSparkles className="w-4 h-4" />
                                The #1 Modern Job Portal Platform
                            </div>

                            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 animate-slide-up">
                                Find Your{' '}
                                <span className="gradient-text">Dream Job</span>
                                <br />
                                Build Your Future
                            </h1>

                            <p className="text-lg sm:text-xl text-surface-500 dark:text-surface-400 max-w-2xl mx-auto lg:mx-0 mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                                Connect with top companies, discover amazing opportunities, and take the next step in your career journey with WorkNest.
                            </p>

                            <div className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                                {isAuthenticated ? (
                                    <Link to={dashboardLink} className="btn-primary text-base px-8 py-3">
                                        Go to Dashboard
                                        <HiArrowRight className="w-5 h-5" />
                                    </Link>
                                ) : (
                                    <>
                                        <Link to="/register" className="btn-primary text-base px-8 py-3">
                                            Get Started Free
                                            <HiArrowRight className="w-5 h-5" />
                                        </Link>
                                        <Link to="/jobs" className="btn-secondary text-base px-8 py-3">
                                            Browse Jobs
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Right: Hero Illustration */}
                        <div className="hidden lg:block animate-fade-in" style={{ animationDelay: '0.3s' }}>
                            <div className="relative">
                                <div className="absolute -inset-4 bg-gradient-to-r from-primary-500/20 to-accent-500/20 rounded-3xl blur-2xl" />
                                <img
                                    src="/images/hero-illustration.png"
                                    alt="Professional working on career opportunities"
                                    className="relative w-full max-w-lg mx-auto drop-shadow-2xl rounded-2xl"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 max-w-3xl mx-auto lg:mx-0 animate-fade-in" style={{ animationDelay: '0.4s' }}>
                        {stats.map((stat) => (
                            <div key={stat.label} className="text-center">
                                <p className="text-3xl font-extrabold gradient-text">{stat.value}</p>
                                <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-24 px-4 sm:px-6 lg:px-8 relative">
                <div className="absolute inset-0 opacity-5 dark:opacity-10" style={{ backgroundImage: 'url(/images/bg-pattern.png)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
                            Everything you need to <span className="gradient-text">succeed</span>
                        </h2>
                        <p className="text-surface-500 dark:text-surface-400 max-w-2xl mx-auto">
                            Powerful features designed to help you find your perfect job or the perfect candidate.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, i) => (
                            <div
                                key={feature.title}
                                className="glass-card-hover p-6 animate-slide-up"
                                style={{ animationDelay: `${i * 0.1}s` }}
                            >
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} shadow-lg flex items-center justify-center mb-4`}>
                                    <feature.icon className="w-6 h-6 text-white" />
                                </div>
                                <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                                <p className="text-sm text-surface-500 dark:text-surface-400">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="glass-card p-12 text-center relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary-500/5 to-accent-500/5" />
                        <div className="relative">
                            <h2 className="text-3xl font-extrabold mb-4">Ready to get started?</h2>
                            <p className="text-surface-500 dark:text-surface-400 mb-8 max-w-lg mx-auto">
                                Join thousands of professionals who&apos;ve found their dream jobs through WorkNest.
                            </p>
                            {!isAuthenticated && (
                                <Link to="/register" className="btn-accent text-base px-8 py-3">
                                    Create Free Account
                                    <HiArrowRight className="w-5 h-5" />
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-surface-200 dark:border-surface-800 py-8 px-4">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-1.5">
                        <img src="/images/logo.svg" alt="WorkNest" className="w-8 h-8" />
                        <span className="font-bold tracking-wide">
                            <span className="text-primary-600 dark:text-primary-400">WORK</span>
                            <span>NEST</span>
                        </span>
                    </div>
                    <p className="text-sm text-surface-500">© 2026 WorkNest. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
