import { Check, CircleAlert, LoaderCircle } from "lucide-react";

import type { AnalysisPhase } from "@/types/analysis";

const PHASE_COPY: Record<Exclude<AnalysisPhase, "error">, string> = {
  idle: "Pan and zoom the map to choose an area for analysis.",
  fetching: "Fetching OpenStreetMap road network…",
  grid: "Generating spatial grid…",
  metrics: "Calculating road metrics…",
  complete: "Analysis complete. Select a grid cell to inspect it.",
};

interface AnalysisStatusProps {
  phase: AnalysisPhase;
  source: "live" | "demo" | null;
  error: string | null;
}

export function AnalysisStatus({ phase, source, error }: AnalysisStatusProps) {
  const isLoading = ["fetching", "grid", "metrics"].includes(phase);

  return (
    <section
      aria-live="polite"
      className={`border p-3 ${
        phase === "error"
          ? "border-[#d8b6a9] bg-[#fff8f3]"
          : phase === "complete"
            ? "border-[#bdd0c6] bg-[#edf4ee]"
            : "border-[#d2d8d5] bg-[#f1f2ee]"
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isLoading ? (
          <LoaderCircle
            size={15}
            className="mt-0.5 shrink-0 animate-spin text-[#2f7d71]"
          />
        ) : phase === "complete" ? (
          <Check size={15} className="mt-0.5 shrink-0 text-[#2f7d71]" />
        ) : phase === "error" ? (
          <CircleAlert size={15} className="mt-0.5 shrink-0 text-[#a24e3c]" />
        ) : (
          <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#809396]" />
        )}
        <div>
          <p className="text-xs font-semibold leading-5 text-[#415d63]">
            {phase === "error"
              ? error ?? "The analysis could not be completed."
              : PHASE_COPY[phase]}
          </p>
          {phase === "complete" && source ? (
            <span
              className={`mt-1 inline-block text-[9px] font-bold tracking-[0.15em] uppercase ${
                source === "demo" ? "text-[#a65c27]" : "text-[#2f6c63]"
              }`}
            >
              {source === "demo" ? "Demo data" : "Live OSM data"}
            </span>
          ) : null}
        </div>
      </div>
    </section>
  );
}
