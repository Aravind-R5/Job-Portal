export default function StatsCard({ icon: Icon, label, value, color = 'primary', trend }) {
    const colorMap = {
        primary: 'from-primary-500 to-primary-600 shadow-primary-500/20',
        accent: 'from-accent-500 to-accent-600 shadow-accent-500/20',
        emerald: 'from-emerald-500 to-emerald-600 shadow-emerald-500/20',
        amber: 'from-amber-500 to-amber-600 shadow-amber-500/20',
        sky: 'from-sky-500 to-sky-600 shadow-sky-500/20',
        rose: 'from-rose-500 to-rose-600 shadow-rose-500/20',
    };

    return (
        <div className="stat-card animate-fade-in">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorMap[color]} shadow-lg flex items-center justify-center flex-shrink-0`}>
                <Icon className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
                <p className="text-sm text-surface-500 dark:text-surface-400 font-medium">{label}</p>
                <div className="flex items-end gap-2">
                    <p className="text-2xl font-bold text-surface-900 dark:text-white">{value}</p>
                    {trend && (
                        <span className={`text-xs font-semibold mb-1 ${trend > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                            {trend > 0 ? '+' : ''}{trend}%
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
