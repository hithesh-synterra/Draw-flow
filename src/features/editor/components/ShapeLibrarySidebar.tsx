import { useMemo, useState, type DragEvent } from "react";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import {
  SHAPE_CATEGORIES,
  SHAPE_DEFINITIONS,
  type ShapeDefinition,
} from "@/features/shapes/shapeCatalog";
import { ShapeVisual } from "@/features/shapes/ShapeSvg";
import { useEditorStore } from "@/stores/useEditorStore";
import type { ShapeCategoryId } from "@/types/diagram";

export const SHAPE_DRAG_MIME = "application/diagram-shape";

export function ShapeLibrarySidebar() {
  const leftSidebarOpen = useEditorStore((state) => state.leftSidebarOpen);
  const addNodeAt = useEditorStore((state) => state.addNodeAt);

  const [query, setQuery] = useState("");
  const [openCategories, setOpenCategories] = useState<
    Record<ShapeCategoryId, boolean>
  >({
    basic: true,
    flowchart: true,
    uml: false,
    database: false,
    network: false,
    general: false,
    custom: false,
  });

  const shapesByCategory = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const grouped = new Map<ShapeCategoryId, ShapeDefinition[]>();

    for (const category of SHAPE_CATEGORIES) {
      grouped.set(category.id, []);
    }

    for (const shape of SHAPE_DEFINITIONS) {
      if (normalized && !shape.label.toLowerCase().includes(normalized)) {
        continue;
      }
      grouped.get(shape.category)?.push(shape);
    }

    return grouped;
  }, [query]);

  if (!leftSidebarOpen) {
    return null;
  }

  const toggleCategory = (categoryId: ShapeCategoryId) => {
    setOpenCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const handleDragStart = (
    event: DragEvent<HTMLButtonElement>,
    shape: ShapeDefinition,
  ) => {
    event.dataTransfer.setData(SHAPE_DRAG_MIME, shape.kind);
    event.dataTransfer.effectAllowed = "move";
  };

  const handleQuickInsert = (shape: ShapeDefinition) => {
    const count = useEditorStore.getState().nodes.length;
    const offset = (count % 6) * 28;
    addNodeAt(shape.kind, { x: 220 + offset, y: 140 + offset });
  };

  const isSearching = query.trim().length > 0;

  return (
    <aside
      aria-label="Shape library"
      className="flex h-full w-60 shrink-0 flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="border-b border-zinc-200 p-3 dark:border-zinc-800">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter shapes..."
            aria-label="Filter shapes"
            className="h-8 w-full rounded-md border border-zinc-200 bg-zinc-50 pr-2.5 pl-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {SHAPE_CATEGORIES.map((category) => {
          const shapes = shapesByCategory.get(category.id) ?? [];
          if (isSearching && shapes.length === 0) {
            return null;
          }

          const isOpen = isSearching || openCategories[category.id];

          return (
            <div key={category.id} className="mb-1">
              <button
                type="button"
                onClick={() => toggleCategory(category.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                <span>{category.label}</span>
                <span className="flex items-center gap-1 text-[11px] font-normal text-zinc-400">
                  {shapes.length}
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>

              {isOpen ? (
                <div className="mt-1 grid grid-cols-2 gap-1.5 px-1 pb-2">
                  {shapes.map((shape) => (
                    <button
                      key={shape.kind}
                      type="button"
                      draggable
                      onDragStart={(event) => handleDragStart(event, shape)}
                      onClick={() => handleQuickInsert(shape)}
                      title={`Drag or click to add ${shape.label}`}
                      className="flex flex-col items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50/70 p-2 text-center transition-colors hover:border-zinc-300 hover:bg-zinc-100 active:cursor-grabbing dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
                    >
                      <div className="h-7 w-10">
                        <ShapeVisual
                          shape={shape.kind}
                          fillColor={shape.defaultFill}
                          borderColor={shape.defaultBorder}
                          borderWidth={1.5}
                          borderRadius={Math.min(shape.defaultBorderRadius, 8)}
                          isThumbnail
                        />
                      </div>
                      <span className="w-full truncate text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
                        {shape.label}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
