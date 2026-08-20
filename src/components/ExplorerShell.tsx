"use client";

import { FlaskConical, Info, MapPinned, Play } from "lucide-react";

import { MapView } from "@/components/map/MapView";
import { DEFAULT_STUDY_AREA } from "@/lib/config/studyAreas";

export function ExplorerShell() {
  return (
    <div className="flex h-dvh min-h-[560px] flex-col bg-[#f4f3ee] text-[#17343a]">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#cfd5d2] bg-[#faf9f5] px-4 md:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-8 place-items-center border border-[#214c52] bg-[#173f47] text-[#f5f5ed]">
            <MapPinned size={17} strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-bold tracking-[0.08em] text-[#15383f] uppercase">
              OSM Quality Explorer
            </h1>
            <p className="hidden text-[10px] font-medium tracking-[0.14em] text-[#728488] uppercase sm:block">
              Intrinsic road-network assessment
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 border border-[#b7c7c2] bg-[#eef3ee] px-2.5 py-1 text-[10px] font-bold tracking-[0.13em] text-[#42665f] uppercase sm:flex">
            <FlaskConical size={12} /> Research prototype
          </span>
          <button
            type="button"
            className="grid size-8 place-items-center border border-[#cbd3d0] bg-white text-[#456269] transition-colors hover:bg-[#eef2ee]"
            aria-label="Open methodology"
          >
            <Info size={16} />
          </button>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside className="z-10 flex w-full shrink-0 flex-col border-b border-[#cbd2cf] bg-[#f8f7f2] md:w-[304px] md:border-r md:border-b-0">
          <div className="flex-1 overflow-y-auto p-5">
            <p className="text-[10px] font-bold tracking-[0.18em] text-[#77898c] uppercase">
              Study area
            </p>
            <div className="mt-2 border border-[#cbd3d0] bg-white p-3">
              <p className="text-sm font-semibold text-[#173b42]">Palo, Leyte</p>
              <p className="mt-0.5 text-xs text-[#6d8084]">Philippines · Municipality</p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold tracking-[0.16em] text-[#77898c] uppercase">
                  Grid size
                </label>
                <select className="mt-2 h-10 w-full border border-[#c4ceca] bg-white px-3 text-sm font-medium outline-none focus:border-[#2f6e6c]">
                  <option>500 m</option>
                </select>
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-[0.16em] text-[#77898c] uppercase">
                  Data source
                </p>
                <div className="mt-2 flex h-10 items-center border border-[#c4ceca] bg-white px-3 text-xs font-semibold text-[#476267]">
                  OpenStreetMap
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-[#d5dad7] pt-5">
              <p className="text-[10px] font-bold tracking-[0.16em] text-[#77898c] uppercase">
                Analysis
              </p>
              <p className="mt-2 text-sm leading-5 text-[#52696e]">
                Choose a grid resolution and analyze the study area.
              </p>
            </div>
          </div>
          <div className="border-t border-[#d2d8d5] p-4">
            <button
              type="button"
              className="flex h-11 w-full items-center justify-center gap-2 bg-[#173f47] text-xs font-bold tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#24575c]"
            >
              <Play size={14} fill="currentColor" /> Analyze area
            </button>
          </div>
        </aside>

        <section className="relative min-h-[320px] flex-1">
          <MapView
            studyArea={DEFAULT_STUDY_AREA}
            grid={null}
            roads={null}
            selectedMetric="qualityScore"
            showGrid
            showRoads
            selectedGridId={null}
            onCellSelect={() => undefined}
          />
          <div className="pointer-events-none absolute top-4 left-4 border border-[#c8d0cd] bg-[#fffef9]/95 px-3 py-2 shadow-sm">
            <p className="text-[10px] font-bold tracking-[0.16em] text-[#6e8285] uppercase">
              Current extent
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#173b42]">Palo, Leyte</p>
          </div>
        </section>
      </main>
    </div>
  );
}
