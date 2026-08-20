import type { AnalysisResult } from "@/types/analysis";

interface StatusBarProps {
  result: AnalysisResult | null;
}

const formatInteger = (value: number): string =>
  new Intl.NumberFormat("en-PH", { maximumFractionDigits: 0 }).format(value);

export function StatusBar({ result }: StatusBarProps) {
  if (!result) {
    return (
      <footer className="flex h-10 shrink-0 items-center justify-between border-t border-[#cad2cf] bg-[#f7f6f1] px-4 text-[10px] font-semibold tracking-[0.08em] text-[#718285] uppercase md:px-5">
        <span>Philippines map ready</span>
        <span className="hidden sm:inline">
          Pan + zoom → OSM → Metrics → Quality map
        </span>
      </footer>
    );
  }

  const stats = [
    ["Cells", formatInteger(result.summary.gridCellCount)],
    ["Roads", `${result.summary.totalRoadLengthKm.toFixed(1)} km`],
    ["Ways", formatInteger(result.summary.roadFeatureCount)],
    ["Junctions", formatInteger(result.summary.intersectionCount)],
    ["Contributors", formatInteger(result.summary.contributorCount)],
  ];

  return (
    <footer className="flex h-10 shrink-0 items-center overflow-x-auto border-t border-[#cad2cf] bg-[#f7f6f1] text-[10px] whitespace-nowrap text-[#556d72]">
      <span
        className={`flex h-full shrink-0 items-center border-r border-[#d2d8d5] px-4 font-bold tracking-[0.12em] uppercase ${
          result.source === "demo" ? "text-[#9b5a2c]" : "text-[#2f6d64]"
        }`}
      >
        {result.source === "demo" ? "Demo data" : "Live OSM"}
      </span>
      {stats.map(([label, value]) => (
        <span
          key={label}
          className="flex h-full shrink-0 items-center gap-1.5 border-r border-[#d2d8d5] px-3"
        >
          <strong className="font-bold text-[#284950]">{value}</strong>
          <span className="tracking-[0.08em] uppercase">{label}</span>
        </span>
      ))}
      <span className="ml-auto hidden px-4 text-[#7c8b8e] lg:inline">
        Analyzed {new Date(result.summary.analyzedAt).toLocaleTimeString("en-PH", {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </span>
    </footer>
  );
}
