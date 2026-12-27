// A simple bar chart, so no chart library is needed. It scrolls sideways when there are many bars.
// latest: start scrolled to the newest bar.
const toEnd = (el) => { if (el) el.scrollLeft = el.scrollWidth; };

export default function SalesChart({ points, label, format, latest }) {
  const max = Math.max(...points.map((p) => p.amount), 1);
  return (
    <div key={points.length} ref={latest ? toEnd : undefined} className="overflow-x-auto print:hidden" role="img" aria-label={label}>
      <div className="flex h-48 items-end gap-2 pt-2">
        {points.map((p) => (
          <div key={p.period} className="flex h-full w-12 shrink-0 flex-col justify-end text-center" title={`${p.period}: ${format(p.amount)}${p.count ? ` (${p.count})` : ''}`}>
            {p.count && <span className="text-[10px] font-semibold">{p.count}</span>}
            <div className="rounded-t bg-primary" style={{ height: `${Math.max((p.amount / max) * 85, 1)}%` }} />
            <span className="mt-1 text-[10px] text-muted">{p.period.length === 7 ? `${p.period.slice(5)}/${p.period.slice(2, 4)}` : `${p.period.slice(8)}/${p.period.slice(5, 7)}`}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
