import {
  memo,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { Handle, NodeResizer, Position, type NodeProps } from "@xyflow/react";
import { ShapeVisual } from "@/features/shapes/ShapeSvg";
import { useAppStore } from "@/stores/useAppStore";
import { useEditorStore } from "@/stores/useEditorStore";
import type { DiagramNode } from "@/types/diagram";

const FONT_WEIGHT_MAP: Record<DiagramNode["data"]["fontWeight"], number> = {
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
};

const HANDLE_CLASS =
  "!h-2.5 !w-2.5 !rounded-full !border-2 !border-white !bg-blue-500 opacity-0 transition-opacity group-hover:opacity-100 dark:!border-zinc-900";

function ShapeNodeComponent({ id, data, selected }: NodeProps<DiagramNode>) {
  const updateNodeData = useEditorStore((state) => state.updateNodeData);
  const theme = useAppStore((state) => state.theme);

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(data.label);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isEditing) {
      setDraft(data.label);
    }
  }, [data.label, isEditing]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  const handleDoubleClick = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    setDraft(data.label);
    setIsEditing(true);
  };

  const commitEdit = () => {
    setIsEditing(false);
    if (draft !== data.label) {
      updateNodeData(id, { label: draft });
    }
  };

  const cancelEdit = () => {
    setDraft(data.label);
    setIsEditing(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Keep Backspace/Delete inside the text editor instead of deleting the node
    event.stopPropagation();

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      commitEdit();
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      cancelEdit();
    }
  };

  const isLabelBottom = data.shape === "uml-actor" || data.shape === "image";
  const isLabelTop =
    data.shape === "uml-class" ||
    data.shape === "uml-interface" ||
    data.shape === "db-table" ||
    data.shape === "gen-container";

  const isDarkTheme =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const effectiveTextColor =
    isDarkTheme &&
    data.fillColor === "transparent" &&
    data.textColor.toLowerCase() === "#18181b"
      ? "#f4f4f5"
      : data.textColor;

  const textStyle = {
    fontFamily: data.fontFamily,
    fontSize: `${data.fontSize}px`,
    fontWeight: FONT_WEIGHT_MAP[data.fontWeight],
    color: effectiveTextColor,
    textAlign: data.textAlign,
  };

  return (
    <div
      onDoubleClick={handleDoubleClick}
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
        isVisible={Boolean(selected) && !isEditing}
        minWidth={64}
        minHeight={36}
        onResizeStart={() => useEditorStore.getState().recordHistorySnapshot()}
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
        className={`absolute inset-0 flex px-2.5 py-1.5 ${
          isEditing ? "pointer-events-auto" : "pointer-events-none"
        } ${
          isLabelBottom
            ? "items-end justify-center pb-1"
            : isLabelTop
              ? "items-start justify-center pt-1.5"
              : "items-center justify-center"
        }`}
      >
        {isEditing ? (
          <textarea
            ref={textareaRef}
            value={draft}
            rows={2}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commitEdit}
            onKeyDown={handleKeyDown}
            aria-label="Edit shape text"
            className="nodrag nopan w-full resize-none rounded bg-transparent leading-snug focus:outline-none"
            style={textStyle}
          />
        ) : (
          <span
            className="w-full whitespace-pre-wrap wrap-break leading-snug"
            style={textStyle}
          >
            {data.label}
          </span>
        )}
      </div>
    </div>
  );
}

export const ShapeNode = memo(ShapeNodeComponent);
