import { useReactFlow, useViewport } from "@xyflow/react";
import { CATEGORY_LABELS } from "@/features/dashboard/data/mockDashboardData";
import { useEditorStore } from "@/stores/useEditorStore";
import type { ConnectorType } from "@/types/diagram";

const GRID_SIZE_OPTIONS = [8, 16, 24, 32] as const;

const CONNECTOR_OPTIONS: { value: ConnectorType; label: string }[] = [
  { value: "smoothstep", label: "Orthogonal" },
  { value: "default", label: "Bezier" },
  { value: "straight", label: "Straight" },
  { value: "step", label: "Step" },
];

const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);
const ZOOM_ANIMATION = {
  duration: 260,
  ease: easeOutCubic,
  interpolate: "smooth" as const,
};

export function DocumentPropertiesPanel() {
  const { zoomIn, zoomOut, zoomTo, fitView } = useReactFlow();
  const { x, y, zoom } = useViewport();

  const documentName = useEditorStore((state) => state.documentName);
  const documentCategory = useEditorStore((state) => state.documentCategory);
  const nodes = useEditorStore((state) => state.nodes);
  const edges = useEditorStore((state) => state.edges);
  const showGrid = useEditorStore((state) => state.showGrid);
  const snapToGrid = useEditorStore((state) => state.snapToGrid);
  const gridSize = useEditorStore((state) => state.gridSize);
  const showMiniMap = useEditorStore((state) => state.showMiniMap);
  const defaultConnectorType = useEditorStore(
    (state) => state.defaultConnectorType,
  );

  const setDocumentName = useEditorStore((state) => state.setDocumentName);
  const toggleGrid = useEditorStore((state) => state.toggleGrid);
  const toggleSnapToGrid = useEditorStore((state) => state.toggleSnapToGrid);
  const setGridSize = useEditorStore((state) => state.setGridSize);
  const toggleMiniMap = useEditorStore((state) => state.toggleMiniMap);
  const setDefaultConnectorType = useEditorStore(
    (state) => state.setDefaultConnectorType,
  );

  const zoomPercent = Math.round(zoom * 100);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Document Title
          </span>
          <input
            type="text"
            value={documentName}
            onChange={(event) => setDocumentName(event.target.value)}
            className="h-7 w-full rounded border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </label>

        <div className="space-y-1.5 rounded-md border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex justify-between">
            <span className="text-zinc-500 dark:text-zinc-400">Category</span>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {CATEGORY_LABELS[documentCategory]}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500 dark:text-zinc-400">Nodes</span>
            <span className="font-mono text-zinc-900 dark:text-zinc-100">
              {nodes.length}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500 dark:text-zinc-400">Connectors</span>
            <span className="font-mono text-zinc-900 dark:text-zinc-100">
              {edges.length}
            </span>
          </div>
        </div>
      </div>

      <section className="space-y-2.5 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Canvas Settings
        </h3>

        <label className="flex items-center justify-between">
          <span className="text-xs text-zinc-700 dark:text-zinc-300">
            Show Grid
          </span>
          <input
            type="checkbox"
            checked={showGrid}
            onChange={toggleGrid}
            className="h-4 w-4 rounded border-zinc-300 accent-zinc-900 dark:accent-zinc-100"
          />
        </label>

        <label className="flex items-center justify-between">
          <span className="text-xs text-zinc-700 dark:text-zinc-300">
            Snap to Grid
          </span>
          <input
            type="checkbox"
            checked={snapToGrid}
            onChange={toggleSnapToGrid}
            className="h-4 w-4 rounded border-zinc-300 accent-zinc-900 dark:accent-zinc-100"
          />
        </label>

        <label className="flex items-center justify-between">
          <span className="text-xs text-zinc-700 dark:text-zinc-300">
            Show MiniMap
          </span>
          <input
            type="checkbox"
            checked={showMiniMap}
            onChange={toggleMiniMap}
            className="h-4 w-4 rounded border-zinc-300 accent-zinc-900 dark:accent-zinc-100"
          />
        </label>

        <div className="space-y-1">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Grid Size
          </span>
          <div className="grid grid-cols-4 gap-1">
            {GRID_SIZE_OPTIONS.map((size) => {
              const active = gridSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setGridSize(size)}
                  className={`h-7 rounded border font-mono text-[11px] font-medium transition-colors ${
                    active
                      ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                      : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                >
                  {size}px
                </button>
              );
            })}
          </div>
        </div>

        <label className="block space-y-1">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Default Connector
          </span>
          <select
            value={defaultConnectorType}
            onChange={(event) =>
              setDefaultConnectorType(event.target.value as ConnectorType)
            }
            className="h-7 w-full rounded border border-zinc-200 bg-white px-2 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            {CONNECTOR_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Viewport &amp; Zoom
        </h3>

        <div className="space-y-2 rounded-md border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex justify-between">
            <span className="text-zinc-500 dark:text-zinc-400">Zoom</span>
            <span className="font-mono text-zinc-900 dark:text-zinc-100">
              {zoomPercent}%
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500 dark:text-zinc-400">Pan (X, Y)</span>
            <span className="font-mono text-zinc-900 dark:text-zinc-100">
              {Math.round(x)}, {Math.round(y)}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1 pt-1">
            <button
              type="button"
              onClick={() => void zoomOut(ZOOM_ANIMATION)}
              className="h-7 rounded border border-zinc-200 bg-white text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              -
            </button>
            <button
              type="button"
              onClick={() => void zoomTo(1, ZOOM_ANIMATION)}
              className="h-7 rounded border border-zinc-200 bg-white font-mono text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              100%
            </button>
            <button
              type="button"
              onClick={() => void zoomIn(ZOOM_ANIMATION)}
              className="h-7 rounded border border-zinc-200 bg-white text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => void fitView({ padding: 0.2, ...ZOOM_ANIMATION })}
              className="h-7 rounded border border-zinc-200 bg-white text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Fit
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}