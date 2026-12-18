import {
  useEffect,
  useMemo,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent,
} from "react";
import { Panel, useReactFlow, useViewport } from "@xyflow/react";
import {
  computeEditableEdgePath,
  getHandleAnchor,
} from "@/features/editor/utils/edgePath";
import { useEditorStore } from "@/stores/useEditorStore";
import type { ConnectorType, DiagramNode } from "@/types/diagram";

interface DiagramMiniMapProps {
  canvasWidth: number;
  canvasHeight: number;
  isDark: boolean;
}

const MINIMAP_W = 192;
const MINIMAP_H = 124;

function getAbsoluteNodeRects(nodes: DiagramNode[]) {
  const byId = new Map<string, DiagramNode>(nodes.map((n) => [n.id, n]));
  const rects = new Map<
    string,
    { x: number; y: number; width: number; height: number; node: DiagramNode }
  >();

  for (const node of nodes) {
    let x = node.position.x;
    let y = node.position.y;
    if (node.parentId) {
      const parent = byId.get(node.parentId);
      if (parent) {
        x += parent.position.x;
        y += parent.position.y;
      }
    }

    const width = node.measured?.width ?? node.width ?? 140;
    const height = node.measured?.height ?? node.height ?? 72;
    rects.set(node.id, { x, y, width, height, node });
  }

  return rects;
}

export function DiagramMiniMap({
  canvasWidth,
  canvasHeight,
  isDark,
}: DiagramMiniMapProps) {
  const { setCenter, zoomIn, zoomOut } = useReactFlow();
  const viewport = useViewport();
  const nodes = useEditorStore((state) => state.nodes);
  const edges = useEditorStore((state) => state.edges);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  const nodeRects = useMemo(() => getAbsoluteNodeRects(nodes), [nodes]);

  const viewRect = useMemo(() => {
    const safeZoom = Math.max(viewport.zoom, 0.1);
    return {
      x: -viewport.x / safeZoom,
      y: -viewport.y / safeZoom,
      width: Math.max(canvasWidth, 400) / safeZoom,
      height: Math.max(canvasHeight, 300) / safeZoom,
    };
  }, [viewport, canvasWidth, canvasHeight]);

  const projection = useMemo(() => {
    let minX = viewRect.x;
    let minY = viewRect.y;
    let maxX = viewRect.x + viewRect.width;
    let maxY = viewRect.y + viewRect.height;

    for (const rect of nodeRects.values()) {
      minX = Math.min(minX, rect.x);
      minY = Math.min(minY, rect.y);
      maxX = Math.max(maxX, rect.x + rect.width);
      maxY = Math.max(maxY, rect.y + rect.height);
    }

    const pad = 48;
    minX -= pad;
    minY -= pad;
    maxX += pad;
    maxY += pad;

    const worldW = Math.max(maxX - minX, 1);
    const worldH = Math.max(maxY - minY, 1);
    const scale = Math.min(MINIMAP_W / worldW, MINIMAP_H / worldH);
    const offsetX = (MINIMAP_W - worldW * scale) / 2;
    const offsetY = (MINIMAP_H - worldH * scale) / 2;

    const toSvgX = (wx: number) => offsetX + (wx - minX) * scale;
    const toSvgY = (wy: number) => offsetY + (wy - minY) * scale;
    const toWorld = (svgX: number, svgY: number) => ({
      x: minX + (svgX - offsetX) / scale,
      y: minY + (svgY - offsetY) / scale,
    });

    return { minX, minY, scale, offsetX, offsetY, toSvgX, toSvgY, toWorld };
  }, [nodeRects, viewRect]);

  const panToClientPosition = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) {
      return;
    }
    const bounds = svg.getBoundingClientRect();
    const svgX =
      ((clientX - bounds.left) / Math.max(bounds.width, 1)) * MINIMAP_W;
    const svgY =
      ((clientY - bounds.top) / Math.max(bounds.height, 1)) * MINIMAP_H;
    const world = projection.toWorld(svgX, svgY);
    void setCenter(world.x, world.y, { zoom: viewport.zoom });
  };

  const handlePointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.stopPropagation();
    event.preventDefault();
    panToClientPosition(event.clientX, event.clientY);

    const handleMove = (moveEvent: PointerEvent) => {
      panToClientPosition(moveEvent.clientX, moveEvent.clientY);
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", cleanup);
      cleanupRef.current = null;
    };

    cleanupRef.current = cleanup;
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", cleanup);
  };

  const handleWheel = (event: WheelEvent<SVGSVGElement>) => {
    event.stopPropagation();
    if (event.deltaY < 0) {
      void zoomIn({ duration: 120 });
    } else {
      void zoomOut({ duration: 120 });
    }
  };

  const worldTransform = `translate(${projection.offsetX}, ${projection.offsetY}) scale(${projection.scale}) translate(${-projection.minX}, ${-projection.minY})`;

  return (
    <Panel position="bottom-right" className="m-3!">
      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-950">
        <svg
          ref={svgRef}
          width={MINIMAP_W}
          height={MINIMAP_H}
          viewBox={`0 0 ${MINIMAP_W} ${MINIMAP_H}`}
          onPointerDown={handlePointerDown}
          onWheel={handleWheel}
          aria-label="Diagram minimap"
          className="block cursor-grab select-none active:cursor-grabbing"
        >
          {/* Render connectors using the exact same routing math as the canvas */}
          <g transform={worldTransform}>
            {edges.map((edge) => {
              const sourceRect = nodeRects.get(edge.source);
              const targetRect = nodeRects.get(edge.target);
              if (!sourceRect || !targetRect) {
                return null;
              }

              const sourceCenter = {
                x: sourceRect.x + sourceRect.width / 2,
                y: sourceRect.y + sourceRect.height / 2,
              };
              const targetCenter = {
                x: targetRect.x + targetRect.width / 2,
                y: targetRect.y + targetRect.height / 2,
              };

              const srcAnchor = getHandleAnchor(
                sourceRect,
                edge.sourceHandle,
                targetCenter,
              );
              const tgtAnchor = getHandleAnchor(
                targetRect,
                edge.targetHandle,
                sourceCenter,
              );

              const connectorType: ConnectorType =
                edge.data?.connectorType ??
                (edge.type as ConnectorType | undefined) ??
                "smoothstep";

              const { path } = computeEditableEdgePath({
                connectorType,
                sourceX: srcAnchor.x,
                sourceY: srcAnchor.y,
                targetX: tgtAnchor.x,
                targetY: tgtAnchor.y,
                sourcePosition: srcAnchor.position,
                targetPosition: tgtAnchor.position,
                waypoint: edge.data?.waypoint,
              });

              const stroke =
                edge.data?.strokeColor ?? (isDark ? "#a1a1aa" : "#52525b");
              const dashArray =
                edge.data?.lineStyle === "dashed"
                  ? "4 3"
                  : edge.data?.lineStyle === "dotted"
                    ? "1.5 2.5"
                    : undefined;

              return (
                <path
                  key={edge.id}
                  d={path}
                  fill="none"
                  stroke={edge.selected ? "#2563eb" : stroke}
                  strokeWidth={1.4}
                  strokeDasharray={dashArray}
                  vectorEffect="non-scaling-stroke"
                  strokeLinecap="round"
                />
              );
            })}
          </g>

          {/* Shapes & Labels */}
          {Array.from(nodeRects.values()).map(({ x, y, width, height, node }) => {
            const sx = projection.toSvgX(x);
            const sy = projection.toSvgY(y);
            const sw = Math.max(width * projection.scale, 4);
            const sh = Math.max(height * projection.scale, 3);
            const rx = Math.min(
              node.data.borderRadius * projection.scale,
              sw / 2,
              sh / 2,
            );

            const fill =
              node.data.fillColor === "transparent"
                ? isDark
                  ? "#18181b"
                  : "#f4f4f5"
                : node.data.fillColor;
            const stroke = node.selected
              ? "#2563eb"
              : node.data.borderColor === "transparent"
                ? isDark
                  ? "#71717a"
                  : "#a1a1aa"
                : node.data.borderColor;

            const fontSize = Math.max(4, Math.min(8, sh * 0.42));
            const label = node.data.label.trim();
            const shortLabel =
              label.length > 14 ? `${label.slice(0, 12)}…` : label;

            return (
              <g key={node.id}>
                <rect
                  x={sx}
                  y={sy}
                  width={sw}
                  height={sh}
                  rx={rx}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={node.selected ? 1.5 : 1}
                />
                {shortLabel && sw >= 16 && sh >= 8 ? (
                  <text
                    x={sx + sw / 2}
                    y={sy + sh / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={fontSize}
                    fill={
                      node.data.fillColor === "transparent" && isDark
                        ? "#e4e4e7"
                        : node.data.textColor
                    }
                    className="pointer-events-none select-none"
                  >
                    {shortLabel}
                  </text>
                ) : null}
              </g>
            );
          })}

          {/* Active Viewport Indicator */}
          <rect
            x={projection.toSvgX(viewRect.x)}
            y={projection.toSvgY(viewRect.y)}
            width={Math.max(viewRect.width * projection.scale, 8)}
            height={Math.max(viewRect.height * projection.scale, 8)}
            fill={
              isDark ? "rgba(59, 130, 246, 0.08)" : "rgba(37, 99, 235, 0.07)"
            }
            stroke={isDark ? "#60a5fa" : "#2563eb"}
            strokeWidth={1}
            rx={2}
          />
        </svg>
      </div>
    </Panel>
  );
}
