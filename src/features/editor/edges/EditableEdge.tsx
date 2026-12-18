import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  useReactFlow,
  type EdgeProps,
} from "@xyflow/react";
import { computeEditableEdgePath } from "@/features/editor/utils/edgePath";
import { useEditorStore } from "@/stores/useEditorStore";
import type { ConnectorType, DiagramEdge } from "@/types/diagram";

export function EditableEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerStart,
  markerEnd,
  label,
  labelStyle,
  labelShowBg,
  labelBgStyle,
  labelBgPadding,
  labelBgBorderRadius,
  selected,
  data,
  type,
  interactionWidth = 24,
}: EdgeProps<DiagramEdge>) {
  const { screenToFlowPosition } = useReactFlow();
  const updateEdgeWaypoint = useEditorStore(
    (state) => state.updateEdgeWaypoint,
  );
  const recordHistorySnapshot = useEditorStore(
    (state) => state.recordHistorySnapshot,
  );

  const [isDraggingMidpoint, setIsDraggingMidpoint] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  const connectorType: ConnectorType =
    data?.connectorType ?? (type as ConnectorType | undefined) ?? "smoothstep";

  const { path, centerX, centerY } = computeEditableEdgePath({
    connectorType,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    waypoint: data?.waypoint,
  });

  const handleMidpointPointerDown = (
    event: ReactPointerEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    event.preventDefault();

    recordHistorySnapshot();
    setIsDraggingMidpoint(true);

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const store = useEditorStore.getState();
      const pos = screenToFlowPosition({
        x: moveEvent.clientX,
        y: moveEvent.clientY,
      });

      const snapped = store.snapToGrid
        ? {
            x: Math.round(pos.x / store.gridSize) * store.gridSize,
            y: Math.round(pos.y / store.gridSize) * store.gridSize,
          }
        : {
            x: Math.round(pos.x),
            y: Math.round(pos.y),
          };

      updateEdgeWaypoint(id, snapped);
    };

    const cleanup = () => {
      setIsDraggingMidpoint(false);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", cleanup);
      cleanupRef.current = null;
    };

    cleanupRef.current = cleanup;
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", cleanup);
  };

  const hasLabel = typeof label === "string" && label.trim().length > 0;

  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        style={style}
        markerStart={markerStart}
        markerEnd={markerEnd}
        label={label}
        labelX={centerX}
        labelY={hasLabel && selected ? centerY - 20 : centerY}
        labelStyle={labelStyle}
        labelShowBg={labelShowBg}
        labelBgStyle={labelBgStyle}
        labelBgPadding={labelBgPadding}
        labelBgBorderRadius={labelBgBorderRadius}
        interactionWidth={interactionWidth}
      />

      {selected || isDraggingMidpoint ? (
        <EdgeLabelRenderer>
          <button
            type="button"
            onPointerDown={handleMidpointPointerDown}
            onDoubleClick={(event) => {
              event.stopPropagation();
              recordHistorySnapshot();
              updateEdgeWaypoint(id, undefined);
            }}
            aria-label="Drag connector midpoint"
            title="Drag to move connector bend (double-click to reset)"
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${centerX}px, ${centerY}px)`,
              pointerEvents: "all",
            }}
            className="nodrag nopan z-20 flex h-3.5 w-3.5 cursor-grab items-center justify-center rounded-full border-2 border-blue-600 bg-white shadow-xs transition-transform hover:scale-125 active:cursor-grabbing dark:bg-zinc-900"
          />
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}
