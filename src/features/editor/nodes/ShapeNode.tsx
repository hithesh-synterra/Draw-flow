import { memo } from "react";
import { Handle, NodeResizer, Position, type NodeProps } from "@xyflow/react";
import { ShapeVisual } from "@/features/shapes/ShapeSvg";
import type { DiagramNode } from "@/types/diagram";

const FONT_WEIGHT_MAP: Record<DiagramNode["data"]["fontWeight"], number> = {
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
};

const HANDLE_CLASS =
  "!h-2.5 !w-2.5 !rounded-full !border-2 !border-white !bg-blue-500 opacity-0 transition-opacity group-hover:opacity-100 dark:!border-zinc-900";

function ShapeNodeComponent({ data, selected }: NodeProps<DiagramNode>) {
  const isLabelBottom = data.shape === "uml-actor" || data.shape === "image";
  const isLabelTop =
    data.shape === "uml-class" ||
    data.shape === "uml-interface" ||
    data.shape === "db-table" ||
    data.shape === "gen-container";

  return (
    <div
      className={`group relative h-full w-full select-none ${
        selected
          ? "ring-2 ring-blue-500 ring-offset-1 dark:ring-offset-zinc-950"
          : ""
      }`}
      style={{
        opacity: data.opacity,
        transform: data.rotation ? `rotate(${data.rotation}deg)` : undefined,
      }}
    >
      <NodeResizer
        isVisible={Boolean(selected)}
        minWidth={64}
        minHeight={36}
        lineClassName="!border-blue-500"
        handleClassName="!h-2 !w-2 !rounded-xs !border !border-blue-600 !bg-white"
      />

      <Handle
        type="source"
        position={Position.Top}
        id="top"
        className={`${HANDLE_CLASS} ${selected ? "opacity-100!" : ""}`}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className={`${HANDLE_CLASS} ${selected ? "opacity-100!" : ""}`}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        className={`${HANDLE_CLASS} ${selected ? "opacity-100!" : ""}`}
      />
      <Handle
        type="source"
        position={Position.Left}
        id="left"
        className={`${HANDLE_CLASS} ${selected ? "opacity-100!" : ""}`}
      />

      <ShapeVisual
        shape={data.shape}
        fillColor={data.fillColor}
        borderColor={data.borderColor}
        borderWidth={data.borderWidth}
        borderRadius={data.borderRadius}
        shadow={data.shadow}
      />

      <div
        className={`pointer-events-none absolute inset-0 flex px-2.5 py-1.5 ${
          isLabelBottom
            ? "items-end justify-center pb-1"
            : isLabelTop
              ? "items-start justify-center pt-1.5"
              : "items-center justify-center"
        }`}
      >
        <span
          className="w-full wrap-break leading-snug"
          style={{
            fontFamily: data.fontFamily,
            fontSize: `${data.fontSize}px`,
            fontWeight: FONT_WEIGHT_MAP[data.fontWeight],
            color: data.textColor,
            textAlign: data.textAlign,
          }}
        >
          {data.label}
        </span>
      </div>
    </div>
  );
}

export const ShapeNode = memo(ShapeNodeComponent);
