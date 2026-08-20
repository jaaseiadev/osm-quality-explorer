import { MapPin } from "lucide-react";

import type { StudyArea } from "@/types/analysis";

interface StudyAreaSelectorProps {
  studyArea: StudyArea;
}

export function StudyAreaSelector({ studyArea }: StudyAreaSelectorProps) {
  return (
    <section>
      <label
        htmlFor="study-area"
        className="section-label"
      >
        Study area
      </label>
      <div className="relative mt-2">
        <MapPin
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#577177]"
          size={15}
        />
        <select
          id="study-area"
          value={studyArea.id}
          disabled
          className="h-11 w-full appearance-none border border-[#c7d0cd] bg-white pr-8 pl-9 text-sm font-semibold text-[#183c42] disabled:opacity-100"
          aria-label="Study area"
        >
          <option value={studyArea.id}>
            {studyArea.name}, {studyArea.province}
          </option>
        </select>
      </div>
      <p className="mt-1.5 text-[11px] text-[#76878a]">
        {studyArea.country} · Configured research extent
      </p>
    </section>
  );
}
