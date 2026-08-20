import { X } from "lucide-react";

import type { GridMetrics } from "@/types/analysis";

interface CellInspectorProps {
  cell: GridMetrics;
  onClose: () => void;
}

const formatNumber = (value: number, decimals = 0): string =>
  new Intl.NumberFormat("en-PH", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

const formatDate = (value: string | null): string => {
  if (!value) return "No metadata";
  return new Intl.DateTimeFormat("en-PH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
};

interface MetricRowProps {
  label: string;
  value: string;
}

function MetricRow({ label, value }: MetricRowProps) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1">
      <dt className="text-[11px] text-[#6c7e81]">{label}</dt>
      <dd className="text-right text-[11px] font-semibold text-[#284b51]">
        {value}
      </dd>
    </div>
  );
}

export function CellInspector({ cell, onClose }: CellInspectorProps) {
  return (
    <section className="border border-[#afc4bd] bg-[#fdfcf7]">
      <div className="flex items-center justify-between border-b border-[#d5ddd9] px-3 py-2">
        <p className="text-[10px] font-bold tracking-[0.16em] text-[#607579] uppercase">
          {cell.gridId.replace("cell-", "Cell ")}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close cell inspector"
          className="grid size-6 place-items-center text-[#6a7d80] hover:bg-[#edf0ec]"
        >
          <X size={14} />
        </button>
      </div>

      <div className="px-3 pt-3 pb-2">
        <p className="text-[9px] font-bold tracking-[0.15em] text-[#77898c] uppercase">
          Quality proxy
        </p>
        <div className="mt-1 flex items-end gap-1.5">
          <strong className="text-3xl font-semibold tracking-tight text-[#245e5e]">
            {cell.qualityScore}
          </strong>
          <span className="pb-1 text-xs font-medium text-[#789092]">/ 100</span>
        </div>

        <p className="mt-3 border-t border-[#e0e4e1] pt-2 text-[9px] font-bold tracking-[0.15em] text-[#77898c] uppercase">
          Road network
        </p>
        <dl className="mt-1">
          <MetricRow label="Road length" value={`${formatNumber(cell.roadLengthKm, 2)} km`} />
          <MetricRow label="Road density" value={`${formatNumber(cell.roadDensity, 2)} km/km²`} />
          <MetricRow label="Road segments" value={formatNumber(cell.roadSegmentCount)} />
          <MetricRow label="Intersections" value={formatNumber(cell.intersectionCount)} />
        </dl>

        <p className="mt-2 border-t border-[#e0e4e1] pt-2 text-[9px] font-bold tracking-[0.15em] text-[#77898c] uppercase">
          OSM activity
        </p>
        <dl className="mt-1">
          <MetricRow label="Contributors" value={formatNumber(cell.contributorCount)} />
          <MetricRow
            label="Avg. latest-edit age"
            value={
              cell.averageDaysSinceEdit === null
                ? "No metadata"
                : `${formatNumber(cell.averageDaysSinceEdit)} days`
            }
          />
          <MetricRow label="Most recent edit" value={formatDate(cell.mostRecentEdit)} />
        </dl>

        <p className="mt-3 border-l-2 border-[#d6a65b] pl-2 text-[10px] leading-4 text-[#7f6846]">
          Experimental intrinsic indicator — not validated completeness.
        </p>
      </div>
    </section>
  );
}
