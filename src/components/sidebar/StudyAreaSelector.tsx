import { Crosshair, Map } from "lucide-react";

import type { AnalysisExtentStatus } from "@/lib/config/studyAreas";

interface StudyAreaSelectorProps {
  extentStatus: AnalysisExtentStatus;
}

const formatArea = (areaKm2: number): string =>
  new Intl.NumberFormat("en-PH", {
    maximumFractionDigits: areaKm2 < 100 ? 1 : 0,
  }).format(areaKm2);

export function StudyAreaSelector({
  extentStatus,
}: StudyAreaSelectorProps) {
  return (
    <section>
      <p className="section-label">Map coverage</p>
      <div className="mt-2 flex items-center gap-3 border border-[#c7d0cd] bg-white px-3 py-2.5">
        <Map className="shrink-0 text-[#42686c]" size={16} />
        <div>
          <p className="text-sm font-semibold text-[#183c42]">Philippines</p>
          <p className="text-[10px] tracking-[0.08em] text-[#77898c] uppercase">
            Nationwide OpenStreetMap
          </p>
        </div>
      </div>
      <div
        className={`mt-2 flex gap-2 border px-3 py-2.5 ${
          extentStatus.ready
            ? "border-[#b7cec5] bg-[#edf5ef] text-[#38675e]"
            : "border-[#d5d5ca] bg-[#f3f2eb] text-[#687a7d]"
        }`}
      >
        <Crosshair className="mt-0.5 shrink-0" size={14} />
        <div>
          <p className="text-[11px] font-semibold">
            {extentStatus.ready
              ? "Current view is ready to analyze"
              : "Zoom in to choose an analysis area"}
          </p>
          <p className="mt-0.5 text-[10px] leading-4 opacity-80">
            {extentStatus.ready
              ? `${formatArea(extentStatus.areaKm2)} km² · about ${extentStatus.estimatedGridCells.toLocaleString("en-PH")} grid cells`
              : "Pan anywhere in the country, then zoom to city or municipal scale."}
          </p>
        </div>
      </div>
    </section>
  );
}
