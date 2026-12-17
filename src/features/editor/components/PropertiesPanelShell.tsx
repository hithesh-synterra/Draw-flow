import { CATEGORY_LABELS } from '@/features/dashboard/data/mockDashboardData';
import { getShapeDefinition } from '@/features/shapes/shapeCatalog';
import { useEditorStore } from '@/stores/useEditorStore';

export function PropertiesPanelShell() {
  const rightPanelOpen = useEditorStore((state) => state.rightPanelOpen);
  const documentName = useEditorStore((state) => state.documentName);
  const documentCategory = useEditorStore((state) => state.documentCategory);
  const nodes = useEditorStore((state) => state.nodes);
  const edges = useEditorStore((state) => state.edges);
  const selectedNodeIds = useEditorStore((state) => state.selectedNodeIds);
  const selectedEdgeIds = useEditorStore((state) => state.selectedEdgeIds);
  const gridSize = useEditorStore((state) => state.gridSize);
  const snapToGrid = useEditorStore((state) => state.snapToGrid);

  if (!rightPanelOpen) {
    return null;
  }

  const selectedNode =
    selectedNodeIds.length === 1
      ? nodes.find((node) => node.id === selectedNodeIds[0]) ?? null
      : null;

  const selectedEdge =
    selectedNodeIds.length === 0 && selectedEdgeIds.length === 1
      ? edges.find((edge) => edge.id === selectedEdgeIds[0]) ?? null
      : null;

  const isMultiSelection = selectedNodeIds.length + selectedEdgeIds.length > 1;

  return (
    <aside
      aria-label="Properties inspector"
      className="flex h-full w-64 shrink-0 flex-col border-l border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <h2 className="text-xs font-semibold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
          Properties
        </h2>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
        {selectedNode ? (
          <>
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Selected Node
              </p>
              <p className="mt-0.5 font-medium text-zinc-900 dark:text-zinc-100">
                {selectedNode.data.label || 'Untitled Shape'}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                {getShapeDefinition(selectedNode.data.shape).label}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-md border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900">
              <div>
                <span className="text-[10px] text-zinc-400">X</span>
                <p className="font-mono text-zinc-900 dark:text-zinc-100">
                  {Math.round(selectedNode.position.x)}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400">Y</span>
                <p className="font-mono text-zinc-900 dark:text-zinc-100">
                  {Math.round(selectedNode.position.y)}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400">Width</span>
                <p className="font-mono text-zinc-900 dark:text-zinc-100">
                  {Math.round(selectedNode.measured?.width ?? selectedNode.width ?? 0)}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400">Height</span>
                <p className="font-mono text-zinc-900 dark:text-zinc-100">
                  {Math.round(selectedNode.measured?.height ?? selectedNode.height ?? 0)}
                </p>
              </div>
            </div>

            <p className="rounded-md border border-dashed border-zinc-200 p-2.5 text-[11px] leading-relaxed text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              Full color, border, typography, and inline text editing controls will be added in Milestone 4.
            </p>
          </>
        ) : selectedEdge ? (
          <>
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Selected Connector
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-zinc-900 dark:text-zinc-100">
                {selectedEdge.id}
              </p>
            </div>

            <div className="space-y-1.5 rounded-md border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Type</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {selectedEdge.type ?? 'smoothstep'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Label</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {typeof selectedEdge.label === 'string' && selectedEdge.label
                    ? selectedEdge.label
                    : 'None'}
                </span>
              </div>
            </div>

            <p className="rounded-md border border-dashed border-zinc-200 p-2.5 text-[11px] leading-relaxed text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              Connector styling, arrow heads, and edge label editing will be added in Milestone 4.
            </p>
          </>
        ) : isMultiSelection ? (
          <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="font-medium text-zinc-900 dark:text-zinc-100">Multiple Selected</p>
            <p className="mt-1 text-zinc-500 dark:text-zinc-400">
              {selectedNodeIds.length} nodes, {selectedEdgeIds.length} connectors
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Document
              </p>
              <p className="mt-0.5 truncate font-medium text-zinc-900 dark:text-zinc-100">
                {documentName}
              </p>
            </div>

            <div className="space-y-1.5 rounded-md border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Category</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {CATEGORY_LABELS[documentCategory]}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Nodes</span>
                <span className="font-mono text-zinc-900 dark:text-zinc-100">{nodes.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Connectors</span>
                <span className="font-mono text-zinc-900 dark:text-zinc-100">{edges.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Grid Size</span>
                <span className="font-mono text-zinc-900 dark:text-zinc-100">{gridSize}px</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Snap</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {snapToGrid ? 'On' : 'Off'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}