export default function StatCard({ title, value, subtitle, icon: Icon, tone = 'navy' }) {
  const tones = {
    navy: 'bg-[#e8f0fc] text-[#08285e]',
    indigo: 'bg-[#e8f0fc] text-[#1d5bbf]',
    amber: 'bg-amber-50 text-amber-600',
    sky: 'bg-sky-50 text-sky-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600',
    slate: 'bg-slate-100 text-slate-600',
  };

  return (
    <div className="card p-4 sm:p-5 transition-shadow hover:shadow-[0_6px_24px_rgba(8,40,94,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#08285e] tabular-nums">
            {value}
          </p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              tones[tone] || tones.navy
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
