export function CardSkeleton() {
    return (
        <div className="glass-card p-6 animate-fade-in">
            <div className="flex items-start gap-4 mb-4">
                <div className="skeleton w-12 h-12 rounded-xl" />
                <div className="flex-1">
                    <div className="skeleton h-5 w-3/4 mb-2" />
                    <div className="skeleton h-4 w-1/2" />
                </div>
                <div className="skeleton h-6 w-20 rounded-full" />
            </div>
            <div className="flex gap-3 mb-4">
                <div className="skeleton h-4 w-24" />
                <div className="skeleton h-4 w-24" />
                <div className="skeleton h-4 w-20" />
            </div>
            <div className="flex gap-1.5">
                <div className="skeleton h-6 w-16 rounded-lg" />
                <div className="skeleton h-6 w-20 rounded-lg" />
                <div className="skeleton h-6 w-14 rounded-lg" />
            </div>
        </div>
    );
}

export function TableSkeleton({ rows = 5, cols = 4 }) {
    return (
        <div className="glass-card overflow-hidden">
            <div className="p-4 border-b border-surface-200 dark:border-surface-700">
                <div className="skeleton h-6 w-48" />
            </div>
            <div className="divide-y divide-surface-100 dark:divide-surface-800">
                {Array.from({ length: rows }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 p-4">
                        {Array.from({ length: cols }).map((_, j) => (
                            <div key={j} className={`skeleton h-4 flex-1 ${j === 0 ? 'max-w-[200px]' : ''}`} />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

export function StatSkeleton() {
    return (
        <div className="glass-card p-6">
            <div className="flex items-center gap-4">
                <div className="skeleton w-12 h-12 rounded-xl" />
                <div className="flex-1">
                    <div className="skeleton h-4 w-20 mb-2" />
                    <div className="skeleton h-7 w-16" />
                </div>
            </div>
        </div>
    );
}
