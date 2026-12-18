import { useEditorStore } from "@/stores/useEditorStore";
import type {
  ConnectorType,
  DiagramEdge,
  DiagramEdgeData,
} from "@/types/diagram";

interface EdgePropertiesPanelProps {
  edge: DiagramEdge;
}

const CONNECTOR_OPTIONS: { value: ConnectorType; label: string }[] = [
  { value: "smoothstep", label: "Orthogonal (Smooth)" },
  { value: "default", label: "Bezier Curve" },
  { value: "straight", label: "Straight" },
  { value: "step", label: "Sharp Step" },
];

const LINE_STYLE_OPTIONS: {
  value: DiagramEdgeData["lineStyle"];
  label: string;
}[] = [
  { value: "solid", label: "Solid" },
  { value: "dashed", label: "Dashed" },
  { value: "dotted", label: "Dotted" },
];

const ARROW_OPTIONS: { value: DiagramEdgeData["arrowType"]; label: string }[] = [
  { value: "none", label: "None" },
  { value: "end", label: "Single Arrow" },
  { value: "both", label: "Double Arrow" },
];

const EDGE_COLOR_SWATCHES = [
  "#52525b",
  "#18181b",
  "#2563eb",
  "#059669",
  "#d97706",
  "#dc2626",
];

export function EdgePropertiesPanel({ edge }: EdgePropertiesPanelProps) {
  const updateEdgeProperties = useEditorStore(
    (state) => state.updateEdgeProperties,
  );
  const updateEdgeWaypoint = useEditorStore(
    (state) => state.updateEdgeWaypoint,
  );
  const recordHistorySnapshot = useEditorStore(
    (state) => state.recordHistorySnapshot,
  );

  const data: DiagramEdgeData = edge.data ?? {
    strokeColor: "#52525b",
    strokeWidth: 1.5,
    lineStyle: "solid",
    arrowType: "end",
    connectorType: "smoothstep",
  };

  const labelText = typeof edge.label === "string" ? edge.label : "";

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          Connector
        </p>
        <label className="mt-1.5 block space-y-1">
          <span className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
            Edge Label
          </span>
          <input
            type="text"
            value={labelText}
            placeholder="Optional label..."
            onChange={(event) =>
              updateEdgeProperties(edge.id, { label: event.target.value })
            }
            className="h-7 w-full rounded border border-zinc-200 bg-white px-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </label>
      </div>

      <section className="space-y-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Routing &amp; Stroke
        </h3>

        <label className="block space-y-1">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Connector Type
          </span>
          <select
            value={data.connectorType}
            onChange={(event) =>
              updateEdgeProperties(edge.id, {
                connectorType: event.target.value as ConnectorType,
              })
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

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Line Color
            </span>
            <input
              type="color"
              aria-label="Line color"
              value={data.strokeColor}
              onChange={(event) =>
                updateEdgeProperties(edge.id, { strokeColor: event.target.value })
              }
              className="h-6 w-8 cursor-pointer rounded border border-zinc-200 bg-transparent p-0.5 dark:border-zinc-700"
            />
          </div>

          <div className="flex gap-1.5">
            {EDGE_COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                aria-label={`Set line color ${swatch}`}
                onClick={() =>
                  updateEdgeProperties(edge.id, { strokeColor: swatch })
                }
                className={`h-5 w-5 rounded border ${
                  data.strokeColor === swatch
                    ? "ring-2 ring-blue-500 ring-offset-1 dark:ring-offset-zinc-950"
                    : "border-zinc-300 dark:border-zinc-700"
                }`}
                style={{ backgroundColor: swatch }}
              />
            ))}
          </div>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-zinc-500 dark:text-zinc-400">Thickness</span>
            <span className="font-mono text-zinc-700 dark:text-zinc-300">
              {data.strokeWidth}px
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={6}
            step={0.5}
            value={data.strokeWidth}
            onChange={(event) =>
              updateEdgeProperties(edge.id, {
                strokeWidth: Number(event.target.value) || 1.5,
              })
            }
            className="w-full accent-zinc-900 dark:accent-zinc-100"
          />
        </label>

        <div className="space-y-1">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Line Style
          </span>
          <div className="grid grid-cols-3 gap-1">
            {LINE_STYLE_OPTIONS.map((option) => {
              const active = data.lineStyle === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    updateEdgeProperties(edge.id, { lineStyle: option.value })
                  }
                  className={`h-7 rounded border text-[11px] font-medium transition-colors ${
                    active
                      ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                      : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Arrow Type
          </span>
          <div className="grid grid-cols-3 gap-1">
            {ARROW_OPTIONS.map((option) => {
              const active = data.arrowType === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    updateEdgeProperties(edge.id, { arrowType: option.value })
                  }
                  className={`h-7 rounded border text-[11px] font-medium transition-colors ${
                    active
                      ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                      : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-zinc-600 dark:text-zinc-300">
            Animated Flow
          </span>
          <input
            type="checkbox"
            checked={Boolean(data.animated)}
            onChange={(event) =>
              updateEdgeProperties(edge.id, { animated: event.target.checked })
            }
            className="h-4 w-4 rounded border-zinc-300 accent-zinc-900 dark:accent-zinc-100"
          />
        </label>

        {data.waypoint ? (
          <button
            type="button"
            onClick={() => {
              recordHistorySnapshot();
              updateEdgeWaypoint(edge.id, undefined);
            }}
            className="h-7 w-full rounded border border-zinc-200 bg-white px-2 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Reset Custom Bend
          </button>
        ) : null}
      </section>
    </div>
  );
}