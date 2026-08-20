import {
  QUALITY_COLORS,
  SEQUENTIAL_COLORS,
  getMetricDefinition,
} from "@/lib/config/metrics";
import type { GridMetrics, MetricKey } from "@/types/analysis";

interface LegendProps {
  metric: MetricKey;
  metrics: GridMetrics[];
}

const formatValue = (value: number, decimals: number): string =>
  new Intl.NumberFormat("en-PH", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

export function Legend({ metric, metrics }: LegendProps) {
  const definition = getMetricDefinition(metric);
  const values = metrics.flatMap((cell) => {
    const value = cell[metric];
    return typeof value === "number" && Number.isFinite(value) ? [value] : [];
  });
  const minimum = values.length > 0 ? Math.min(...values) : 0;
  const maximum = values.length > 0 ? Math.max(...values) : 0;

  return (
    <section>
      <div className="flex items-center justify-between">
        <p className="section-label">Legend</p>
        <span className="text-[9px] font-semibold tracking-[0.12em] text-[#849295] uppercase">
          {definition.unit}
        </span>
      </div>
      <p className="mt-2 text-xs font-semibold text-[#3e5c62]">
        {definition.label}
      </p>
      {metric === "qualityScore" ? (
        <>
          <div className="mt-2 grid grid-cols-5 gap-px" aria-hidden="true">
            {QUALITY_COLORS.map((color) => (
              <span key={color} className="h-2.5" style={{ backgroundColor: color }} />
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[9px] font-semibold tracking-[0.1em] text-[#77878a] uppercase">
            <span>Low · 0</span>
            <span>High · 100</span>
          </div>
        </>
      ) : (
        <>
          <div className="mt-2 grid grid-cols-5 gap-px" aria-hidden="true">
            {SEQUENTIAL_COLORS.map((color) => (
              <span key={color} className="h-2.5" style={{ backgroundColor: color }} />
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[9px] font-semibold text-[#77878a]">
            <span>{formatValue(minimum, definition.decimals)}</span>
            <span>{formatValue(maximum, definition.decimals)}</span>
          </div>
        </>
      )}
      <p className="mt-2 text-[10px] leading-4 text-[#819093]">
        {definition.description}
      </p>
    </section>
  );
}
