interface LayerControlsProps {
  showGrid: boolean;
  showRoads: boolean;
  disabled: boolean;
  onGridChange: (visible: boolean) => void;
  onRoadsChange: (visible: boolean) => void;
}

export function LayerControls({
  showGrid,
  showRoads,
  disabled,
  onGridChange,
  onRoadsChange,
}: LayerControlsProps) {
  return (
    <fieldset disabled={disabled}>
      <legend className="section-label">Map layers</legend>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <label className="flex h-9 cursor-pointer items-center gap-2 border border-[#cbd3d0] bg-white px-2.5 text-xs font-medium text-[#486268] has-disabled:cursor-not-allowed has-disabled:opacity-45">
          <input
            type="checkbox"
            checked={showGrid}
            onChange={(event) => onGridChange(event.target.checked)}
            className="size-3.5 accent-[#2f7d71]"
          />
          Grid
        </label>
        <label className="flex h-9 cursor-pointer items-center gap-2 border border-[#cbd3d0] bg-white px-2.5 text-xs font-medium text-[#486268] has-disabled:cursor-not-allowed has-disabled:opacity-45">
          <input
            type="checkbox"
            checked={showRoads}
            onChange={(event) => onRoadsChange(event.target.checked)}
            className="size-3.5 accent-[#2f7d71]"
          />
          Roads
        </label>
      </div>
    </fieldset>
  );
}
