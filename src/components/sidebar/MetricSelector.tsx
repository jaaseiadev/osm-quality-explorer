import { METRIC_DEFINITIONS } from "@/lib/config/metrics";
import type { MetricKey } from "@/types/analysis";

interface MetricSelectorProps {
  value: MetricKey;
  disabled: boolean;
  onChange: (value: MetricKey) => void;
}

export function MetricSelector({
  value,
  disabled,
  onChange,
}: MetricSelectorProps) {
  return (
    <fieldset disabled={disabled}>
      <legend className="section-label">Visualized metric</legend>
      <div className="mt-2 space-y-0.5">
        {METRIC_DEFINITIONS.map((metric) => {
          const isSelected = value === metric.key;
          return (
            <label
              key={metric.key}
              className={`flex min-h-8 items-center gap-2.5 px-2 text-[12px] font-medium transition-colors ${
                isSelected
                  ? "bg-[#e5eee8] text-[#194d4d]"
                  : "text-[#51686d] hover:bg-[#eef1ed]"
              } ${disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"}`}
            >
              <input
                type="radio"
                name="metric"
                value={metric.key}
                checked={isSelected}
                onChange={() => onChange(metric.key)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`size-2 rounded-full border ${
                  isSelected
                    ? "border-[#2f7d71] bg-[#2f7d71]"
                    : "border-[#91a19e] bg-transparent"
                }`}
              />
              <span>{metric.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
