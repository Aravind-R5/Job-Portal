export default function StatsCard({ icon: Icon, label, value, color = 'primary', trend }) {
    const colorMap = {
        primary: 'bg-blue-50 text-blue-600 border-blue-200',
        accent: 'bg-rose-50 text-rose-600 border-rose-200',
        emerald: 'bg-emerald-50 text-emerald-600 border-emerald-200',
        amber: 'bg-amber-50 text-amber-600 border-amber-200',
        sky: 'bg-sky-50 text-sky-600 border-sky-200',
        rose: 'bg-rose-50 text-rose-600 border-rose-200',
    };

    return (
        <div className="stat-card animate-fade-in">
            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center flex-shrink-0 ${colorMap[color] || colorMap.primary}`}>
                <Icon className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-surface-600 truncate">{label}</p>
                <div className="flex items-end gap-2 mt-1">
                    <p className="font-display text-2xl font-extrabold text-surface-900">{value}</p>
                    {trend && (
                        <span className={`font-mono text-xs font-semibold mb-1 ${trend > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {trend > 0 ? '+' : ''}{trend}%
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
