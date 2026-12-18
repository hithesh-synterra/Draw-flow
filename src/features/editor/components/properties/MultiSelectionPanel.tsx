import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalSpaceBetween,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalSpaceBetween,
  Copy,
  Group,
  Trash,
} from "lucide-react";
import type { NodeAlignment } from "@/features/editor/utils/layoutTools";
import { useEditorStore } from "@/stores/useEditorStore";

const ALIGN_BUTTONS: {
  alignment: NodeAlignment;
  label: string;
  icon: typeof AlignStartVertical;
}[] = [
  { alignment: "left", label: "Align left edges", icon: AlignStartVertical },
  {
    alignment: "center",
    label: "Align horizontal centers",
    icon: AlignCenterVertical,
  },
  { alignment: "right", label: "Align right edges", icon: AlignEndVertical },
  { alignment: "top", label: "Align top edges", icon: AlignStartHorizontal },
  {
    alignment: "middle",
    label: "Align vertical centers",
    icon: AlignCenterHorizontal,
  },
  {
    alignment: "bottom",
    label: "Align bottom edges",
    icon: AlignEndHorizontal,
  },
];

export function MultiSelectionPanel() {
  const nodes = useEditorStore((state) => state.nodes);
  const selectedNodeIds = useEditorStore((state) => state.selectedNodeIds);
  const selectedEdgeIds = useEditorStore((state) => state.selectedEdgeIds);
  const alignSelected = useEditorStore((state) => state.alignSelected);
  const distributeSelected = useEditorStore(
    (state) => state.distributeSelected,
  );
  const groupSelected = useEditorStore((state) => state.groupSelected);
  const duplicateSelected = useEditorStore((state) => state.duplicateSelected);
  const deleteSelected = useEditorStore((state) => state.deleteSelected);

  const selectedSet = new Set(selectedNodeIds);
  const topLevelCount = nodes.filter(
    (node) => selectedSet.has(node.id) && !node.parentId,
  ).length;

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="font-medium text-zinc-900 dark:text-zinc-100">
          Multiple Elements Selected
        </p>
        <p className="mt-1 text-zinc-500 dark:text-zinc-400">
          {selectedNodeIds.length} nodes, {selectedEdgeIds.length} connectors
        </p>
      </div>

      {topLevelCount >= 2 ? (
        <section className="space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Alignment
          </h3>
          <div className="grid grid-cols-3 gap-1.5">
            {ALIGN_BUTTONS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.alignment}
                  type="button"
                  onClick={() => alignSelected(item.alignment)}
                  aria-label={item.label}
                  title={item.label}
                  className="flex h-8 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>

          {topLevelCount >= 3 ? (
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => distributeSelected("horizontal")}
                title="Distribute horizontally"
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded border border-zinc-200 bg-white px-2 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <AlignHorizontalSpaceBetween className="h-3.5 w-3.5" />
                Space H
              </button>
              <button
                type="button"
                onClick={() => distributeSelected("vertical")}
                title="Distribute vertically"
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded border border-zinc-200 bg-white px-2 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <AlignVerticalSpaceBetween className="h-3.5 w-3.5" />
                Space V
              </button>
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Actions
        </h3>

        {topLevelCount >= 2 ? (
          <button
            type="button"
            onClick={groupSelected}
            className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Group className="h-3.5 w-3.5" />
            Group Selection (Ctrl+G)
          </button>
        ) : null}

        {selectedNodeIds.length > 0 ? (
          <button
            type="button"
            onClick={duplicateSelected}
            className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Copy className="h-3.5 w-3.5" />
            Duplicate (Ctrl+D)
          </button>
        ) : null}

        <button
          type="button"
          onClick={deleteSelected}
          className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-red-200 bg-white px-3 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:bg-zinc-950 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          <Trash className="h-3.5 w-3.5" />
          Delete Selected
        </button>
      </section>
    </div>
  );
}