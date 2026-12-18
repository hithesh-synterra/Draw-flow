import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  ReactFlow,
  useReactFlow,
  SelectionMode,
  type EdgeTypes,
  type NodeTypes,
  type OnSelectionChangeFunc,
  type Viewport,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { DiagramMiniMap } from "@/features/editor/components/DiagramMiniMap";
import { SHAPE_DRAG_MIME } from "@/features/editor/components/ShapeLibrarySidebar";
import { EditableEdge } from "@/features/editor/edges/EditableEdge";
import { ShapeNode } from "@/features/editor/nodes/ShapeNode";
import {
  getShapeDefinition,
  isShapeKind,
} from "@/features/shapes/shapeCatalog";
import { useAppStore } from "@/stores/useAppStore";
import { useEditorStore } from "@/stores/useEditorStore";
import type { DiagramEdge, DiagramNode } from "@/types/diagram";

const nodeTypes: NodeTypes = {
  shape: ShapeNode,
};

const edgeTypes: EdgeTypes = {
  smoothstep: EditableEdge,
  default: EditableEdge,
  straight: EditableEdge,
  step: EditableEdge,
};

export function DiagramCanvas() {
  const { screenToFlowPosition, zoomOut, zoomIn } = useReactFlow();
  const lastRightTapRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 960, height: 640 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) {
      return;
    }

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setCanvasSize({ width: rect.width, height: rect.height });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const theme = useAppStore((state) => state.theme);
  const nodes = useEditorStore((state) => state.nodes);
  const edges = useEditorStore((state) => state.edges);
  const showGrid = useEditorStore((state) => state.showGrid);
  const snapToGrid = useEditorStore((state) => state.snapToGrid);
  const gridSize = useEditorStore((state) => state.gridSize);
  const showMiniMap = useEditorStore((state) => state.showMiniMap);

  const onNodesChange = useEditorStore((state) => state.onNodesChange);
  const onEdgesChange = useEditorStore((state) => state.onEdgesChange);
  const onConnect = useEditorStore((state) => state.onConnect);
  const onReconnect = useEditorStore((state) => state.onReconnect);
  const addNodeAt = useEditorStore((state) => state.addNodeAt);
  const setSelection = useEditorStore((state) => state.setSelection);
  const setViewport = useEditorStore((state) => state.setViewport);

  const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

  const ZOOM_ANIMATION = {
    duration: 260,
    ease: easeOutCubic,
    interpolate: "smooth" as const,
  };
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = theme === "dark" || (theme === "system" && prefersDark);

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const recordHistorySnapshot = useEditorStore(
    (state) => state.recordHistorySnapshot,
  );

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const rawKind = event.dataTransfer.getData(SHAPE_DRAG_MIME);
      if (!rawKind || !isShapeKind(rawKind)) {
        return;
      }

      const def = getShapeDefinition(rawKind);
      const flowPos = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      // Center the dropped shape under the cursor
      addNodeAt(rawKind, {
        x: Math.round(flowPos.x - def.defaultWidth / 2),
        y: Math.round(flowPos.y - def.defaultHeight / 2),
      });
    },
    [addNodeAt, screenToFlowPosition],
  );

  const handlePaneContextMenu = useCallback(
    (event: ReactMouseEvent | MouseEvent) => {
      event.preventDefault();
      const now = Date.now();
      if (now - lastRightTapRef.current < 500) {
        lastRightTapRef.current = 0;
        void zoomOut(ZOOM_ANIMATION);
        return;
      }
      lastRightTapRef.current = now;
    },
    [zoomOut],
  );
  const handlePaneClick = useCallback(
    (event: ReactMouseEvent) => {
      if (event.detail !== 2) {
        return;
      }

      if (event.altKey) {
        void zoomOut(ZOOM_ANIMATION);
        return;
      }

      void zoomIn(ZOOM_ANIMATION);
    },
    [zoomIn, zoomOut],
  );
  const handleSelectionChange = useCallback<
    OnSelectionChangeFunc<DiagramNode, DiagramEdge>
  >(
    ({ nodes: selectedNodes, edges: selectedEdges }) => {
      setSelection(
        selectedNodes.map((node) => node.id),
        selectedEdges.map((edge) => edge.id),
      );
    },
    [setSelection],
  );

  const handleMoveEnd = useCallback(
    (_event: MouseEvent | TouchEvent | null, nextViewport: Viewport) => {
      setViewport(nextViewport);
    },
    [setViewport],
  );

  return (
    <div
      ref={containerRef}
      className="relative min-w-0 flex-1 bg-zinc-50 dark:bg-zinc-950"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <ReactFlow<DiagramNode, DiagramEdge>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onReconnect={onReconnect}
        edgesReconnectable={true}
        reconnectRadius={24}
        onSelectionChange={handleSelectionChange}
        onMoveEnd={handleMoveEnd}
        onNodeDragStart={recordHistorySnapshot}
        onSelectionDragStart={recordHistorySnapshot}
        onPaneClick={handlePaneClick}
        onPaneContextMenu={handlePaneContextMenu}
        connectionMode={ConnectionMode.Loose}
        selectionMode={SelectionMode.Partial}
        selectionKeyCode="Shift"
        multiSelectionKeyCode={["Meta", "Control", "Shift"]}
        snapToGrid={snapToGrid}
        snapGrid={[gridSize, gridSize]}
        minZoom={0.2}
        maxZoom={3}
        zoomOnDoubleClick={false}
        zoomOnPinch={true}
        panOnScroll={true}
        deleteKeyCode={["Backspace", "Delete"]}
        forceColorMode={isDark ? "dark" : "light"}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        proOptions={{ hideAttribution: true }}
      >
        {showGrid ? (
          <Background
            variant={BackgroundVariant.Dots}
            gap={gridSize}
            size={1}
            color={isDark ? "#3f3f46" : "#d4d4d8"}
          />
        ) : null}

        {showMiniMap ? (
          <DiagramMiniMap
            canvasWidth={canvasSize.width}
            canvasHeight={canvasSize.height}
            isDark={isDark}
          />
        ) : null}
      </ReactFlow>
    </div>
  );
}
