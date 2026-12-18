import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  Position,
  useReactFlow,
  type EdgeProps,
} from "@xyflow/react";
import { useEditorStore } from "@/stores/useEditorStore";
import type { ConnectorType, DiagramEdge } from "@/types/diagram";

interface Point {
  x: number;
  y: number;
}

function dedupeSequentialPoints(points: Point[]): Point[] {
  const result: Point[] = [];
  for (const pt of points) {
    const prev = result[result.length - 1];
    if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) > 0.5) {
      result.push(pt);
    }
  }
  return result;
}

function buildRoundedOrthogonalPath(rawPoints: Point[], radius: number): string {
  const points = dedupeSequentialPoints(rawPoints);
  if (points.length === 0) {
    return "";
  }
  if (points.length === 1) {
    return `M ${points[0]!.x},${points[0]!.y}`;
  }
  if (points.length === 2 || radius <= 0) {
    return points
      .map((pt, index) => `${index === 0 ? "M" : "L"} ${pt.x},${pt.y}`)
      .join(" ");
  }

  const commands: string[] = [`M ${points[0]!.x},${points[0]!.y}`];

  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1]!;
    const curr = points[i]!;
    const next = points[i + 1]!;

    const dx1 = curr.x - prev.x;
    const dy1 = curr.y - prev.y;
    const dx2 = next.x - curr.x;
    const dy2 = next.y - curr.y;

    const len1 = Math.hypot(dx1, dy1);
    const len2 = Math.hypot(dx2, dy2);

    if (len1 === 0 || len2 === 0) {
      commands.push(`L ${curr.x},${curr.y}`);
      continue;
    }

    const r = Math.min(radius, len1 / 2, len2 / 2);
    const p1x = curr.x - (dx1 / len1) * r;
    const p1y = curr.y - (dy1 / len1) * r;
    const p2x = curr.x + (dx2 / len2) * r;
    const p2y = curr.y + (dy2 / len2) * r;

    commands.push(`L ${p1x},${p1y}`);
    commands.push(`Q ${curr.x},${curr.y} ${p2x},${p2y}`);
  }

  const last = points[points.length - 1]!;
  commands.push(`L ${last.x},${last.y}`);
  return commands.join(" ");
}

function computeEditableEdgePath(params: {
  connectorType: ConnectorType;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  sourcePosition: Position;
  targetPosition: Position;
  waypoint?: Point;
}): { path: string; centerX: number; centerY: number } {
  const {
    connectorType,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    waypoint,
  } = params;

  if (!waypoint) {
    if (connectorType === "default") {
      const [path, centerX, centerY] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
      });
      return { path, centerX, centerY };
    }

    if (connectorType === "straight") {
      const [path, centerX, centerY] = getStraightPath({
        sourceX,
        sourceY,
        targetX,
        targetY,
      });
      return { path, centerX, centerY };
    }

    const [path, centerX, centerY] = getSmoothStepPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      borderRadius: connectorType === "step" ? 0 : 8,
    });
    return { path, centerX, centerY };
  }

  const { x: wx, y: wy } = waypoint;

  if (connectorType === "default") {
    // Quadratic Bezier passing exactly through (wx, wy) at t = 0.5
    const cx = 2 * wx - 0.5 * (sourceX + targetX);
    const cy = 2 * wy - 0.5 * (sourceY + targetY);
    return {
      path: `M ${sourceX},${sourceY} Q ${cx},${cy} ${targetX},${targetY}`,
      centerX: wx,
      centerY: wy,
    };
  }

  if (connectorType === "straight") {
    return {
      path: `M ${sourceX},${sourceY} L ${wx},${wy} L ${targetX},${targetY}`,
      centerX: wx,
      centerY: wy,
    };
  }

  const isHorizontalExit =
    sourcePosition === Position.Left || sourcePosition === Position.Right;

  const orthogonalPoints: Point[] = isHorizontalExit
    ? [
        { x: sourceX, y: sourceY },
        { x: wx, y: sourceY },
        { x: wx, y: wy },
        { x: targetX, y: wy },
        { x: targetX, y: targetY },
      ]
    : [
        { x: sourceX, y: sourceY },
        { x: sourceX, y: wy },
        { x: wx, y: wy },
        { x: wx, y: targetY },
        { x: targetX, y: targetY },
      ];

  return {
    path: buildRoundedOrthogonalPath(
      orthogonalPoints,
      connectorType === "step" ? 0 : 8,
    ),
    centerX: wx,
    centerY: wy,
  };
}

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
