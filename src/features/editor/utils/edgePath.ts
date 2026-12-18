import {
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  Position,
} from "@xyflow/react";
import type { ConnectorType } from "@/types/diagram";

export interface Point {
  x: number;
  y: number;
}

export interface NodeBox {
  x: number;
  y: number;
  width: number;
  height: number;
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

export function getHandleAnchor(
  box: NodeBox,
  handleId: string | null | undefined,
  otherCenter: Point,
): { x: number; y: number; position: Position } {
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;

  let side = handleId;
  if (side !== "top" && side !== "right" && side !== "bottom" && side !== "left") {
    const dx = otherCenter.x - cx;
    const dy = otherCenter.y - cy;
    if (Math.abs(dx) >= Math.abs(dy)) {
      side = dx >= 0 ? "right" : "left";
    } else {
      side = dy >= 0 ? "bottom" : "top";
    }
  }

  switch (side) {
    case "top":
      return { x: cx, y: box.y, position: Position.Top };
    case "right":
      return { x: box.x + box.width, y: cy, position: Position.Right };
    case "bottom":
      return { x: cx, y: box.y + box.height, position: Position.Bottom };
    case "left":
      return { x: box.x, y: cy, position: Position.Left };
    default:
      return { x: cx, y: cy, position: Position.Bottom };
  }
}

export function computeEditableEdgePath(params: {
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
