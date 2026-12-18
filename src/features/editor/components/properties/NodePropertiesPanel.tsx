import { AlignCenter, AlignLeft, AlignRight } from "lucide-react";
import { getShapeDefinition } from "@/features/shapes/shapeCatalog";
import { useEditorStore } from "@/stores/useEditorStore";
import type { DiagramNode, DiagramNodeData } from "@/types/diagram";

interface NodePropertiesPanelProps {
  node: DiagramNode;
}

const FONT_FAMILIES = [
  { label: "Inter (Sans)", value: "Inter, system-ui, sans-serif" },
  { label: "System UI", value: "system-ui, sans-serif" },
  { label: "Serif (Georgia)", value: "Georgia, serif" },
  {
    label: "Monospace",
    value: "ui-monospace, SFMono-Regular, Menlo, monospace",
  },
];

const FONT_WEIGHTS: { label: string; value: DiagramNodeData["fontWeight"] }[] =
  [
    { label: "Regular", value: "normal" },
    { label: "Medium", value: "medium" },
    { label: "Semibold", value: "semibold" },
    { label: "Bold", value: "bold" },
  ];

const COLOR_SWATCHES = [
  "#ffffff",
  "#f4f4f5",
  "#eff6ff",
  "#ecfdf5",
  "#fffbeb",
  "#fef2f2",
  "#18181b",
];

function toHexColor(value: string, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}

function parseNumber(raw: string, fallback: number): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function NodePropertiesPanel({ node }: NodePropertiesPanelProps) {
  const updateNodeData = useEditorStore((state) => state.updateNodeData);
  const updateNodeGeometry = useEditorStore(
    (state) => state.updateNodeGeometry,
  );

  const width = Math.round(node.measured?.width ?? node.width ?? 120);
  const height = Math.round(node.measured?.height ?? node.height ?? 64);
  const shapeLabel = getShapeDefinition(node.data.shape).label;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          {shapeLabel}
        </p>
        <label className="mt-1.5 block space-y-1">
          <span className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
            Text Label
          </span>
          <textarea
            rows={2}
            value={node.data.label}
            onChange={(event) =>
              updateNodeData(node.id, { label: event.target.value })
            }
            className="w-full resize-none rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </label>
      </div>

      <section className="space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          General
        </h3>

        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              X
            </span>
            <input
              type="number"
              value={Math.round(node.position.x)}
              onChange={(event) =>
                updateNodeGeometry(node.id, {
                  x: parseNumber(event.target.value, node.position.x),
                })
              }
              className="h-7 w-full rounded border border-zinc-200 bg-white px-2 font-mono text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>

          <label className="space-y-1">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Y
            </span>
            <input
              type="number"
              value={Math.round(node.position.y)}
              onChange={(event) =>
                updateNodeGeometry(node.id, {
                  y: parseNumber(event.target.value, node.position.y),
                })
              }
              className="h-7 w-full rounded border border-zinc-200 bg-white px-2 font-mono text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>

          <label className="space-y-1">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Width
            </span>
            <input
              type="number"
              min={40}
              value={width}
              onChange={(event) =>
                updateNodeGeometry(node.id, {
                  width: parseNumber(event.target.value, width),
                })
              }
              className="h-7 w-full rounded border border-zinc-200 bg-white px-2 font-mono text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>

          <label className="space-y-1">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Height
            </span>
            <input
              type="number"
              min={28}
              value={height}
              onChange={(event) =>
                updateNodeGeometry(node.id, {
                  height: parseNumber(event.target.value, height),
                })
              }
              className="h-7 w-full rounded border border-zinc-200 bg-white px-2 font-mono text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-zinc-500 dark:text-zinc-400">Rotation</span>
            <span className="font-mono text-zinc-700 dark:text-zinc-300">
              {node.data.rotation}°
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={360}
            step={5}
            value={node.data.rotation}
            onChange={(event) =>
              updateNodeData(node.id, {
                rotation: parseNumber(event.target.value, 0),
              })
            }
            className="w-full accent-zinc-900 dark:accent-zinc-100"
          />
        </label>
      </section>

      <section className="space-y-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Appearance
        </h3>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Fill Color
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  updateNodeData(node.id, { fillColor: "transparent" })
                }
                className={`rounded border px-1.5 py-0.5 text-[10px] ${
                  node.data.fillColor === "transparent"
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                    : "border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                None
              </button>
              <input
                type="color"
                aria-label="Fill color"
                value={toHexColor(node.data.fillColor, "#ffffff")}
                onChange={(event) =>
                  updateNodeData(node.id, { fillColor: event.target.value })
                }
                className="h-6 w-8 cursor-pointer rounded border border-zinc-200 bg-transparent p-0.5 dark:border-zinc-700"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                aria-label={`Set fill color ${swatch}`}
                onClick={() => updateNodeData(node.id, { fillColor: swatch })}
                className={`h-5 w-5 rounded border ${
                  node.data.fillColor === swatch
                    ? "ring-2 ring-blue-500 ring-offset-1 dark:ring-offset-zinc-950"
                    : "border-zinc-300 dark:border-zinc-700"
                }`}
                style={{ backgroundColor: swatch }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Border Color
          </span>
          <input
            type="color"
            aria-label="Border color"
            value={toHexColor(node.data.borderColor, "#3f3f46")}
            onChange={(event) =>
              updateNodeData(node.id, { borderColor: event.target.value })
            }
            className="h-6 w-8 cursor-pointer rounded border border-zinc-200 bg-transparent p-0.5 dark:border-zinc-700"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Border Width
            </span>
            <input
              type="number"
              min={0}
              max={10}
              step={0.5}
              value={node.data.borderWidth}
              onChange={(event) =>
                updateNodeData(node.id, {
                  borderWidth: Math.max(
                    0,
                    parseNumber(event.target.value, node.data.borderWidth),
                  ),
                })
              }
              className="h-7 w-full rounded border border-zinc-200 bg-white px-2 font-mono text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>

          <label className="space-y-1">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Radius
            </span>
            <input
              type="number"
              min={0}
              max={999}
              value={node.data.borderRadius}
              onChange={(event) =>
                updateNodeData(node.id, {
                  borderRadius: Math.max(
                    0,
                    parseNumber(event.target.value, node.data.borderRadius),
                  ),
                })
              }
              className="h-7 w-full rounded border border-zinc-200 bg-white px-2 font-mono text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-zinc-500 dark:text-zinc-400">Opacity</span>
            <span className="font-mono text-zinc-700 dark:text-zinc-300">
              {Math.round(node.data.opacity * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={node.data.opacity}
            onChange={(event) =>
              updateNodeData(node.id, {
                opacity: parseNumber(event.target.value, 1),
              })
            }
            className="w-full accent-zinc-900 dark:accent-zinc-100"
          />
        </label>

        <label className="flex items-center justify-between pt-0.5">
          <span className="text-[11px] text-zinc-600 dark:text-zinc-300">
            Drop Shadow
          </span>
          <input
            type="checkbox"
            checked={node.data.shadow}
            onChange={(event) =>
              updateNodeData(node.id, { shadow: event.target.checked })
            }
            className="h-4 w-4 rounded border-zinc-300 accent-zinc-900 dark:accent-zinc-100"
          />
        </label>
      </section>

      <section className="space-y-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Typography
        </h3>

        <label className="block space-y-1">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Font Family
          </span>
          <select
            value={node.data.fontFamily}
            onChange={(event) =>
              updateNodeData(node.id, { fontFamily: event.target.value })
            }
            className="h-7 w-full rounded border border-zinc-200 bg-white px-2 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            {!FONT_FAMILIES.some((f) => f.value === node.data.fontFamily) ? (
              <option value={node.data.fontFamily}>
                {node.data.fontFamily}
              </option>
            ) : null}
            {FONT_FAMILIES.map((font) => (
              <option key={font.value} value={font.value}>
                {font.label}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Font Size
            </span>
            <input
              type="number"
              min={8}
              max={64}
              value={node.data.fontSize}
              onChange={(event) =>
                updateNodeData(node.id, {
                  fontSize: Math.max(
                    8,
                    parseNumber(event.target.value, node.data.fontSize),
                  ),
                })
              }
              className="h-7 w-full rounded border border-zinc-200 bg-white px-2 font-mono text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>

          <label className="space-y-1">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Weight
            </span>
            <select
              value={node.data.fontWeight}
              onChange={(event) =>
                updateNodeData(node.id, {
                  fontWeight: event.target
                    .value as DiagramNodeData["fontWeight"],
                })
              }
              className="h-7 w-full rounded border border-zinc-200 bg-white px-2 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            >
              {FONT_WEIGHTS.map((weight) => (
                <option key={weight.value} value={weight.value}>
                  {weight.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Text Color
          </span>
          <input
            type="color"
            aria-label="Text color"
            value={toHexColor(node.data.textColor, "#18181b")}
            onChange={(event) =>
              updateNodeData(node.id, { textColor: event.target.value })
            }
            className="h-6 w-8 cursor-pointer rounded border border-zinc-200 bg-transparent p-0.5 dark:border-zinc-700"
          />
        </div>

        <div className="space-y-1">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Alignment
          </span>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { value: "left", icon: AlignLeft, label: "Align left" },
                { value: "center", icon: AlignCenter, label: "Align center" },
                { value: "right", icon: AlignRight, label: "Align right" },
              ] as const
            ).map((option) => {
              const Icon = option.icon;
              const active = node.data.textAlign === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-label={option.label}
                  onClick={() =>
                    updateNodeData(node.id, { textAlign: option.value })
                  }
                  className={`flex h-7 items-center justify-center rounded border transition-colors ${
                    active
                      ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                      : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
