import { Ungroup } from "lucide-react";
import { DocumentPropertiesPanel } from "@/features/editor/components/properties/DocumentPropertiesPanel";
import { EdgePropertiesPanel } from "@/features/editor/components/properties/EdgePropertiesPanel";
import { MultiSelectionPanel } from "@/features/editor/components/properties/MultiSelectionPanel";
import { NodePropertiesPanel } from "@/features/editor/components/properties/NodePropertiesPanel";
import { useEditorStore } from "@/stores/useEditorStore";

export function PropertiesPanelShell() {
  const rightPanelOpen = useEditorStore((state) => state.rightPanelOpen);
  const nodes = useEditorStore((state) => state.nodes);
  const edges = useEditorStore((state) => state.edges);
  const selectedNodeIds = useEditorStore((state) => state.selectedNodeIds);
  const selectedEdgeIds = useEditorStore((state) => state.selectedEdgeIds);
  const ungroupSelected = useEditorStore((state) => state.ungroupSelected);

  if (!rightPanelOpen) {
    return null;
  }

  const selectedNode =
    selectedNodeIds.length === 1 && selectedEdgeIds.length === 0
      ? (nodes.find((node) => node.id === selectedNodeIds[0]) ?? null)
      : null;

  const isGroupContainer =
    selectedNode !== null &&
    nodes.some((node) => node.parentId === selectedNode.id);

  const selectedEdge =
    selectedNodeIds.length === 0 && selectedEdgeIds.length === 1
      ? (edges.find((edge) => edge.id === selectedEdgeIds[0]) ?? null)
      : null;

  const isMultiSelection = selectedNodeIds.length + selectedEdgeIds.length > 1;

  const panelTitle = selectedNode
    ? isGroupContainer
      ? "Group Properties"
      : "Shape Properties"
    : selectedEdge
      ? "Connector Properties"
      : isMultiSelection
        ? "Selection"
        : "Document Settings";

  return (
    <aside
      aria-label="Properties inspector"
      className="flex h-full w-72 shrink-0 flex-col border-l border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-900 dark:text-zinc-100">
          {panelTitle}
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 text-xs">
        {selectedNode ? (
          <div className="space-y-4">
            {isGroupContainer ? (
              <button
                type="button"
                onClick={ungroupSelected}
                className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Ungroup className="h-3.5 w-3.5" />
                Ungroup (Ctrl+Shift+G)
              </button>
            ) : null}
            <NodePropertiesPanel node={selectedNode} />
          </div>
        ) : selectedEdge ? (
          <EdgePropertiesPanel edge={selectedEdge} />
        ) : isMultiSelection ? (
          <MultiSelectionPanel />
        ) : (
          <DocumentPropertiesPanel />
        )}
      </div>
    </aside>
  );
}