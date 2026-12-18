import { useEffect } from "react";
import { useReactFlow } from "@xyflow/react";
import { useEditorStore } from "@/stores/useEditorStore";

const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);
const ZOOM_ANIMATION = {
  duration: 260,
  ease: easeOutCubic,
  interpolate: "smooth" as const,
};

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function useEditorShortcuts(): void {
  const { zoomIn, zoomOut, zoomTo } = useReactFlow();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      const store = useEditorStore.getState();

      if (mod && key === "s") {
        event.preventDefault();
        if (event.shiftKey) {
          void store.saveDocumentAs();
        } else {
          void store.saveDocument();
        }
        return;
      }

      if (isEditableElement(event.target)) {
        return;
      }

      if (mod && key === "y") {
        event.preventDefault();
        store.redo();
        return;
      }

      if (mod && key === "c") {
        event.preventDefault();
        store.copySelected();
        return;
      }

      if (mod && key === "v") {
        event.preventDefault();
        store.pasteClipboard();
        return;
      }

      if (mod && key === "d") {
        event.preventDefault();
        store.duplicateSelected();
        return;
      }

      if (mod && key === "a") {
        event.preventDefault();
        store.selectAll();
        return;
      }

      if (mod && key === "g") {
        event.preventDefault();
        if (event.shiftKey) {
          store.ungroupSelected();
        } else {
          store.groupSelected();
        }
        return;
      }

      if (mod && (key === "=" || key === "+")) {
        event.preventDefault();
        void zoomIn(ZOOM_ANIMATION);
        return;
      }

      if (mod && key === "-") {
        event.preventDefault();
        void zoomOut(ZOOM_ANIMATION);
        return;
      }

      if (mod && key === "0") {
        event.preventDefault();
        void zoomTo(1, ZOOM_ANIMATION);
        return;
      }

      if (
        store.selectedNodeIds.length > 0 &&
        (event.key === "ArrowUp" ||
          event.key === "ArrowDown" ||
          event.key === "ArrowLeft" ||
          event.key === "ArrowRight")
      ) {
        event.preventDefault();
        const step = event.shiftKey || store.snapToGrid ? store.gridSize : 2;
        const dx =
          event.key === "ArrowLeft"
            ? -step
            : event.key === "ArrowRight"
              ? step
              : 0;
        const dy =
          event.key === "ArrowUp"
            ? -step
            : event.key === "ArrowDown"
              ? step
              : 0;
        store.nudgeSelected(dx, dy);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [zoomIn, zoomOut, zoomTo]);
}
