import { useState } from 'react';

function ChartTooltip({ text }) {
  if (!text) return null;
  return (
    <div
      role="status"
      className="pointer-events-none absolute right-4 top-3 z-10 rounded-md bg-[#08285e] px-2.5 py-1 text-[11px] font-medium text-white shadow-md"
    >
      {text}
    </div>
  );
}

function ChartCardHeader({ title, subtitle, badge }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-[#08285e]">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {badge && (
        <span className="shrink-0 rounded-full bg-[#e8f0fc] px-2.5 py-0.5 text-[11px] font-semibold text-[#08285e] tabular-nums">
          {badge}
        </span>
      )}
    </div>
  );
}

/**
 * Compact interactive SVG donut chart with legend and hover tooltips.
 */
export function DonutChartCard({
  title,
  subtitle,
  items = [],
  total,
  centerLabel = 'Total',
  compact = false,
}) {
  const [hoveredKey, setHoveredKey] = useState(null);

  const computedTotal =
    typeof total === 'number'
      ? total
      : items.reduce((sum, item) => sum + (item.count || 0), 0);

  const size = compact ? 120 : 132;
  const strokeWidth = compact ? 16 : 18;
  const center = size / 2;
  const radius = center - strokeWidth / 2 - 2;
  const circumference = 2 * Math.PI * radius;

  const nonZeroItems = items.filter((item) => item.count > 0);
  const gapPx = nonZeroItems.length > 1 ? 2 : 0;

  let cumulativeLength = 0;
  const segments = nonZeroItems.map((item) => {
    const fraction = computedTotal > 0 ? item.count / computedTotal : 0;
    const rawLength = fraction * circumference;
    const drawLength = Math.max(0, rawLength - gapPx);
    const dashOffset = -cumulativeLength;
    cumulativeLength += rawLength;
    return {
      ...item,
      drawLength,
      dashOffset,
    };
  });

  const activeItem = items.find((item) => item.key === hoveredKey) || null;
  const activePct =
    activeItem && computedTotal > 0
      ? Math.round((activeItem.count / computedTotal) * 100)
      : 0;

  return (
    <div className="card relative flex flex-col justify-between p-4 sm:p-5">
      <ChartTooltip
        text={
          activeItem ? `${activeItem.label}: ${activeItem.count} (${activePct}%)` : null
        }
      />

      <ChartCardHeader
        title={title}
        subtitle={subtitle}
        badge={`${computedTotal} total`}
      />

      <div className="mt-3.5 flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-5">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90 overflow-visible"
            role="img"
            aria-label={`${title} donut chart`}
          >
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="transparent"
              stroke="#f1f5f9"
              strokeWidth={strokeWidth}
            />
            {segments.map((seg) => {
              const isActive = hoveredKey === seg.key;
              const isDimmed = hoveredKey !== null && !isActive;
              return (
                <circle
                  key={seg.key}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={isActive ? strokeWidth + 3 : strokeWidth}
                  strokeDasharray={`${seg.drawLength} ${circumference}`}
                  strokeDashoffset={seg.dashOffset}
                  className="cursor-pointer transition-all duration-200"
                  style={{ opacity: isDimmed ? 0.35 : 1 }}
                  onMouseEnter={() => setHoveredKey(seg.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                />
              );
            })}
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
            <span className="text-lg font-bold leading-none text-slate-900 tabular-nums">
              {activeItem ? activeItem.count : computedTotal}
            </span>
            <span className="mt-1 max-w-[72px] truncate text-[10px] font-medium text-slate-500">
              {activeItem ? `${activePct}% ${activeItem.label}` : centerLabel}
            </span>
          </div>
        </div>

        <div className="w-full min-w-0 flex-1 space-y-1">
          {items.map((item) => {
            const pct =
              computedTotal > 0 ? Math.round((item.count / computedTotal) * 100) : 0;
            const isActive = hoveredKey === item.key;
            return (
              <div
                key={item.key}
                tabIndex={0}
                onMouseEnter={() => setHoveredKey(item.key)}
                onMouseLeave={() => setHoveredKey(null)}
                onFocus={() => setHoveredKey(item.key)}
                onBlur={() => setHoveredKey(null)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1 text-xs transition-colors ${
                  isActive ? 'bg-slate-100' : 'hover:bg-slate-50'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate font-medium text-slate-700">{item.label}</span>
                </span>
                <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                  {item.count}{' '}
                  <span className="font-normal text-slate-400">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Compact horizontal bar chart for category distribution.
 */
export function HorizontalBarCard({
  title,
  subtitle,
  items = [],
  total,
  barColor = '#6366f1',
  emptyMessage = 'No category data available yet.',
}) {
  const [hoveredKey, setHoveredKey] = useState(null);

  const computedTotal =
    typeof total === 'number'
      ? total
      : items.reduce((sum, item) => sum + (item.count || 0), 0);
  const maxCount = items.reduce((max, item) => Math.max(max, item.count || 0), 0);

  const activeItem = items.find((item) => item.key === hoveredKey) || null;
  const activePct =
    activeItem && computedTotal > 0
      ? Math.round((activeItem.count / computedTotal) * 100)
      : 0;

  return (
    <div className="card relative flex flex-col justify-between p-4 sm:p-5">
      <ChartTooltip
        text={
          activeItem ? `${activeItem.label}: ${activeItem.count} (${activePct}%)` : null
        }
      />

      <ChartCardHeader
        title={title}
        subtitle={subtitle}
        badge={`${items.length} ${items.length === 1 ? 'category' : 'categories'}`}
      />

      {items.length === 0 ? (
        <div className="mt-4 flex flex-1 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 py-8 text-xs text-slate-500">
          {emptyMessage}
        </div>
      ) : (
        <div className="mt-3.5 max-h-[188px] space-y-2 overflow-y-auto pr-1">
          {items.map((item) => {
            const pctOfTotal =
              computedTotal > 0 ? Math.round((item.count / computedTotal) * 100) : 0;
            const barWidthPct = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
            const isActive = hoveredKey === item.key;

            return (
              <div
                key={item.key}
                tabIndex={0}
                onMouseEnter={() => setHoveredKey(item.key)}
                onMouseLeave={() => setHoveredKey(null)}
                onFocus={() => setHoveredKey(item.key)}
                onBlur={() => setHoveredKey(null)}
                className={`cursor-pointer rounded-md px-1.5 py-1 transition-colors ${
                  isActive ? 'bg-slate-50' : ''
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                  <span
                    className="truncate font-medium text-slate-700"
                    title={item.label}
                  >
                    {item.label}
                  </span>
                  <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                    {item.count}{' '}
                    <span className="font-normal text-slate-400">({pctOfTotal}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${barWidthPct}%`,
                      minWidth: item.count > 0 ? '6px' : '0px',
                      backgroundColor: barColor,
                      opacity: hoveredKey !== null && !isActive ? 0.55 : 1,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Compact proportional distribution chart for Student vs Staff submitted requests.
 */
export function RoleDistributionCard({
  title,
  subtitle,
  items = [],
  emptyMessage = 'No requests submitted by Students or Staff yet.',
}) {
  const [hoveredKey, setHoveredKey] = useState(null);

  const roleTotal = items.reduce((sum, item) => sum + (item.count || 0), 0);
  const activeItem = items.find((item) => item.key === hoveredKey) || null;
  const activePct =
    activeItem && roleTotal > 0
      ? Math.round((activeItem.count / roleTotal) * 100)
      : 0;

  return (
    <div className="card relative flex flex-col justify-between p-4 sm:p-5">
      <ChartTooltip
        text={
          activeItem ? `${activeItem.label}: ${activeItem.count} (${activePct}%)` : null
        }
      />

      <ChartCardHeader
        title={title}
        subtitle={subtitle}
        badge={`${roleTotal} submitted`}
      />

      <div className="mt-3.5 space-y-3.5">
        <div
          className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
          role="img"
          aria-label="Requests submitted by Students and Staff"
        >
          {roleTotal > 0 &&
            items.map((item) => {
              const widthPct = (item.count / roleTotal) * 100;
              if (widthPct <= 0) return null;
              const isActive = hoveredKey === item.key;
              return (
                <div
                  key={item.key}
                  onMouseEnter={() => setHoveredKey(item.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  className="h-full cursor-pointer transition-all duration-300 first:rounded-l-full last:rounded-r-full"
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: item.color,
                    opacity: hoveredKey !== null && !isActive ? 0.45 : 1,
                  }}
                />
              );
            })}
        </div>

        {roleTotal === 0 ? (
          <p className="text-center text-xs text-slate-500">{emptyMessage}</p>
        ) : null}

        <div className="space-y-2">
          {items.map((item) => {
            const pct = roleTotal > 0 ? Math.round((item.count / roleTotal) * 100) : 0;
            const isActive = hoveredKey === item.key;
            return (
              <div
                key={item.key}
                tabIndex={0}
                onMouseEnter={() => setHoveredKey(item.key)}
                onMouseLeave={() => setHoveredKey(null)}
                onFocus={() => setHoveredKey(item.key)}
                onBlur={() => setHoveredKey(null)}
                className={`cursor-pointer rounded-lg border px-3 py-2 transition-colors ${
                  isActive
                    ? 'border-slate-300 bg-slate-50'
                    : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50'
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 font-medium text-slate-700">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.label}
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {item.count}{' '}
                    <span className="font-normal text-slate-400">({pct}%)</span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      minWidth: item.count > 0 ? '6px' : '0px',
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
