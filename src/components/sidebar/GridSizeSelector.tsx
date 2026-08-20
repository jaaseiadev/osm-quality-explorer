import { GRID_SIZE_OPTIONS } from "@/lib/config/studyAreas";
import type { GridSizeMeters } from "@/types/analysis";

interface GridSizeSelectorProps {
  value: GridSizeMeters;
  disabled: boolean;
  onChange: (value: GridSizeMeters) => void;
}

export function GridSizeSelector({
  value,
  disabled,
  onChange,
}: GridSizeSelectorProps) {
  return (
    <section>
      <label htmlFor="grid-size" className="section-label">
        Grid resolution
      </label>
      <select
        id="grid-size"
        value={value}
        disabled={disabled}
        onChange={(event) =>
          onChange(Number(event.target.value) as GridSizeMeters)
        }
        className="mt-2 h-10 w-full border border-[#c7d0cd] bg-white px-3 text-sm font-semibold text-[#183c42] disabled:cursor-not-allowed disabled:bg-[#eef0ed] disabled:text-[#8b9898]"
      >
        {GRID_SIZE_OPTIONS.map((size) => (
          <option key={size} value={size}>
            {size === 1000 ? "1,000" : size} m
          </option>
        ))}
      </select>
      <p className="mt-1.5 text-[11px] leading-4 text-[#76878a]">
        Smaller cells reveal finer variation but require more computation.
      </p>
    </section>
  );
}
