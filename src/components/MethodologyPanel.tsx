"use client";

import { useEffect } from "react";
import { FlaskConical, X } from "lucide-react";

interface MethodologyPanelProps {
  open: boolean;
  onClose: () => void;
}

export function MethodologyPanel({ open, onClose }: MethodologyPanelProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#102b31]/35" onMouseDown={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="methodology-title"
        onMouseDown={(event) => event.stopPropagation()}
        className="h-full w-full max-w-[460px] overflow-y-auto border-l border-[#bcc9c4] bg-[#fbfaf5] shadow-2xl"
      >
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[#d0d7d4] bg-[#fbfaf5]/95 px-5 py-4 backdrop-blur-sm">
          <div className="flex items-center gap-2.5">
            <FlaskConical size={18} className="text-[#2f746d]" />
            <h2 id="methodology-title" className="text-sm font-bold tracking-[0.1em] text-[#173b42] uppercase">
              Research methodology
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 place-items-center border border-[#cad3d0] bg-white text-[#5a7175] hover:bg-[#edf1ed]"
            aria-label="Close methodology"
            autoFocus
          >
            <X size={16} />
          </button>
        </header>

        <div className="space-y-7 px-6 py-7 text-sm leading-6 text-[#51686d]">
          <section>
            <p className="method-label">What is this?</p>
            <p className="mt-2">
              OSM Quality Explorer is an experimental tool for studying whether
              characteristics contained within OpenStreetMap can reveal spatial
              differences in road-network quality.
            </p>
          </section>

          <section>
            <p className="method-label">Why intrinsic?</p>
            <p className="mt-2">
              In many regions, authoritative road datasets are unavailable or
              difficult to compare. Intrinsic assessment instead studies the
              structure, editing recency, and contributor information contained
              within OSM itself.
            </p>
          </section>

          <section>
            <p className="method-label">Current MVP</p>
            <p className="mt-2">
              The prototype visualizes road density and length, shared road
              junctions, contributors represented by current ways, and the age
              of latest-version timestamps across a square spatial grid.
            </p>
            <div className="mt-3 border-l-2 border-[#d6a65b] bg-[#fff9ef] px-3 py-2 text-xs leading-5 text-[#806744]">
              The Quality Proxy is heuristic and area-relative. It is not a
              scientifically validated measure of map completeness.
            </div>
          </section>

          <section>
            <p className="method-label">Processing pipeline</p>
            <ol className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-xs">
              {[
                "Raw OSM data",
                "Feature extraction",
                "Grid metrics",
                "Normalization",
                "Experimental score",
                "Visualization",
              ].map((step, index) => (
                <li key={step} className="contents">
                  <span className="grid size-5 place-items-center rounded-full bg-[#dfeae4] font-mono text-[9px] font-bold text-[#2c665f]">
                    {index + 1}
                  </span>
                  <span className="pt-0.5 font-medium text-[#486267]">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <p className="method-label">Future research</p>
            <p className="mt-2">
              Future versions may test K-Means, DBSCAN, Isolation Forest, Local
              Outlier Factor, and other clustering or anomaly-detection methods.
              Those methods can identify unusual cells; they do not automatically
              establish completeness and still require evaluation.
            </p>
          </section>

          <p className="border-t border-[#d7ddda] pt-5 text-xs leading-5 text-[#718286]">
            Latest-edit metadata is not full OSM history, and represented
            contributors are not a complete historical contributor count.
            Urban and rural networks also have inherently different structures.
          </p>
        </div>
      </section>
    </div>
  );
}
