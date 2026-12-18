import { useState } from "react";
import { useReactFlow, useViewport } from "@xyflow/react";
import {
  ArrowLeft,
  Check,
  CircleDot,
  ClipboardPaste,
  Copy,
  Download,
  FileDown,
  Grid3x3,
  Layers,
  Loader2,
  Magnet,
  Map as MapIcon,
  Maximize2,
  Moon,
  PanelLeft,
  PanelRight,
  Redo2,
  Save,
  Sun,
  Trash,
  Undo2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { renderDocumentToJsonText } from "@/features/export/exportDiagram";
import { useAppStore } from "@/stores/useAppStore";
import { useEditorStore } from "@/stores/useEditorStore";
import { useHistoryStore } from "@/stores/useHistoryStore";
import type { ConnectorType } from "@/types/diagram";

const CONNECTOR_OPTIONS: { value: ConnectorType; label: string }[] = [
  { value: "smoothstep", label: "Orthogonal" },
  { value: "default", label: "Bezier" },
  { value: "straight", label: "Straight" },
  { value: "step", label: "Step" },
];

const ZOOM_PRESETS = [25, 50, 75, 100, 125, 150, 200, 300] as const;

const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);
const ZOOM_ANIMATION = {
  duration: 260,
  ease: easeOutCubic,
  interpolate: "smooth" as const,
};

function ZoomPresetSelect() {
  const { zoomTo } = useReactFlow();
  const { zoom } = useViewport();
  const zoomPercent = Math.round(zoom * 100);

  return (
    <select
      value={String(zoomPercent)}
      onChange={(event) =>
        void zoomTo(Number(event.target.value) / 100, ZOOM_ANIMATION)
      }
      aria-label="Zoom level"
      title="Select zoom level"
      className="h-8 rounded-md border border-zinc-200 bg-white px-1.5 font-mono text-xs font-medium text-zinc-700 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
    >
      {!ZOOM_PRESETS.includes(zoomPercent as (typeof ZOOM_PRESETS)[number]) ? (
        <option value={String(zoomPercent)}>{zoomPercent}%</option>
      ) : null}
      {ZOOM_PRESETS.map((preset) => (
        <option key={preset} value={String(preset)}>
          {preset}%
        </option>
      ))}
    </select>
  );
}

export function EditorToolbar() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const returnToDashboard = useAppStore((state) => state.returnToDashboard);
  const openFromDisk = useAppStore((state) => state.openFromDisk);

  const canUndo = useHistoryStore((state) => state.past.length > 0);
  const canRedo = useHistoryStore((state) => state.future.length > 0);

  const documentName = useEditorStore((state) => state.documentName);
  const saveStatus = useEditorStore((state) => state.saveStatus);
  const saveError = useEditorStore((state) => state.saveError);
  const selectedNodeIds = useEditorStore((state) => state.selectedNodeIds);
  const selectedEdgeIds = useEditorStore((state) => state.selectedEdgeIds);
  const hasClipboard = useEditorStore((state) =>
    Boolean(state.clipboard && state.clipboard.nodes.length > 0),
  );
  const showGrid = useEditorStore((state) => state.showGrid);
  const snapToGrid = useEditorStore((state) => state.snapToGrid);
  const showMiniMap = useEditorStore((state) => state.showMiniMap);
  const defaultConnectorType = useEditorStore(
    (state) => state.defaultConnectorType,
  );
  const leftSidebarOpen = useEditorStore((state) => state.leftSidebarOpen);
  const rightPanelOpen = useEditorStore((state) => state.rightPanelOpen);

  const setDocumentName = useEditorStore((state) => state.setDocumentName);
  const toDiagramDocument = useEditorStore((state) => state.toDiagramDocument);
  const saveDocument = useEditorStore((state) => state.saveDocument);
  const saveDocumentAs = useEditorStore((state) => state.saveDocumentAs);
  const clearSaveError = useEditorStore((state) => state.clearSaveError);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);
  const copySelected = useEditorStore((state) => state.copySelected);
  const pasteClipboard = useEditorStore((state) => state.pasteClipboard);
  const deleteSelected = useEditorStore((state) => state.deleteSelected);
  const toggleGrid = useEditorStore((state) => state.toggleGrid);
  const toggleSnapToGrid = useEditorStore((state) => state.toggleSnapToGrid);
  const toggleMiniMap = useEditorStore((state) => state.toggleMiniMap);
  const toggleLeftSidebar = useEditorStore((state) => state.toggleLeftSidebar);
  const toggleRightPanel = useEditorStore((state) => state.toggleRightPanel);
  const setDefaultConnectorType = useEditorStore(
    (state) => state.setDefaultConnectorType,
  );

  const canCopy = selectedNodeIds.length > 0;
  const hasSelection = selectedNodeIds.length > 0 || selectedEdgeIds.length > 0;
  const isDark = theme === "dark";

  const handleBackToDashboard = async () => {
    if (useEditorStore.getState().saveStatus === "unsaved") {
      await saveDocument();
    }
    await returnToDashboard();
  };

  const handleExportJson = async () => {
    if (!window.diagramStudio?.export) {
      setExportError("Electron export API is unavailable.");
      return;
    }

    setIsExporting(true);
    setExportError(null);
    try {
      const doc = toDiagramDocument();
      await window.diagramStudio.export.saveFile({
        suggestedName: doc.name || "diagram",
        content: renderDocumentToJsonText(doc),
      });
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : "Failed to export JSON.",
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <header className="shrink-0 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex h-12 items-center justify-between gap-2 overflow-x-auto px-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleBackToDashboard()}
              title="Save and return to Dashboard"
              aria-label="Back to Dashboard"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <Layers className="h-3.5 w-3.5 text-zinc-900 dark:text-zinc-100" />
            </button>

            <button
              type="button"
              onClick={toggleLeftSidebar}
              aria-pressed={leftSidebarOpen}
              aria-label="Toggle shape library"
              title="Toggle shape library"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md border text-xs transition-colors ${
                leftSidebarOpen
                  ? "border-zinc-300 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            <input
              type="text"
              value={documentName}
              onChange={(event) => setDocumentName(event.target.value)}
              aria-label="Diagram title"
              className="h-8 w-36 rounded-md border border-transparent bg-transparent px-2 text-sm font-medium text-zinc-900 hover:border-zinc-200 focus:border-zinc-400 focus:bg-white focus:outline-none dark:text-zinc-100 dark:hover:border-zinc-700 dark:focus:border-zinc-600 dark:focus:bg-zinc-900 sm:w-44"
            />

            <span
              className="inline-flex shrink-0 items-center gap-1 rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
              title="Document save status"
            >
              {saveStatus === "saved" ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  Saved
                </>
              ) : saveStatus === "saving" ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin text-zinc-500" />
                  Saving
                </>
              ) : (
                <>
                  <CircleDot className="h-3 w-3 text-amber-500" />
                  Unsaved
                </>
              )}
            </span>

            <button
              type="button"
              onClick={() => void saveDocument()}
              disabled={saveStatus === "saving"}
              aria-label="Save diagram"
              title="Save (Ctrl+S)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Save className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => void saveDocumentAs()}
              disabled={saveStatus === "saving"}
              aria-label="Save diagram as"
              title="Save As .dgm (Ctrl+Shift+S)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <FileDown className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => void openFromDisk()}
              aria-label="Import or open JSON / .dgm diagram"
              title="Import / Open (.dgm, .json)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Upload className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              aria-label="Redo"
              title="Redo (Ctrl+Y / Ctrl+Shift+Z)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={copySelected}
              disabled={!canCopy}
              aria-label="Copy selected shapes"
              title="Copy (Ctrl+C)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={pasteClipboard}
              disabled={!hasClipboard}
              aria-label="Paste shapes"
              title="Paste (Ctrl+V)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={deleteSelected}
              disabled={!hasSelection}
              aria-label="Delete selected elements"
              title="Delete (Del)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-red-950/40 dark:hover:text-red-400"
            >
              <Trash className="h-3.5 w-3.5" />
            </button>

            <div className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

            <select
              value={defaultConnectorType}
              onChange={(event) =>
                setDefaultConnectorType(event.target.value as ConnectorType)
              }
              aria-label="Default connector type"
              title="Default connector style"
              className="hidden h-8 rounded-md border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-700 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 lg:block"
            >
              {CONNECTOR_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => void zoomOut(ZOOM_ANIMATION)}
              aria-label="Zoom out"
              title="Zoom out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>

            <ZoomPresetSelect />

            <button
              type="button"
              onClick={() => void zoomIn(ZOOM_ANIMATION)}
              aria-label="Zoom in"
              title="Zoom in"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => void fitView({ padding: 0.2, ...ZOOM_ANIMATION })}
              aria-label="Fit view"
              title="Fit view"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>

            <div className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

            <button
              type="button"
              onClick={toggleGrid}
              aria-pressed={showGrid}
              aria-label="Toggle grid"
              title="Toggle grid"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                showGrid
                  ? "border-zinc-300 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              <Grid3x3 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={toggleSnapToGrid}
              aria-pressed={snapToGrid}
              aria-label="Toggle snap to grid"
              title="Snap to grid"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                snapToGrid
                  ? "border-zinc-300 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              <Magnet className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={toggleMiniMap}
              aria-pressed={showMiniMap}
              aria-label="Toggle minimap"
              title="Toggle minimap"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                showMiniMap
                  ? "border-zinc-300 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
            </button>

            <div className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

            <button
              type="button"
              onClick={() => void handleExportJson()}
              disabled={isExporting}
              aria-label="Export diagram as JSON"
              title="Export JSON"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              {isExporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span className="hidden xl:inline">Export JSON</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              title={isDark ? "Light mode" : "Dark mode"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleRightPanel}
              aria-pressed={rightPanelOpen}
              aria-label="Toggle properties panel"
              title="Toggle properties panel"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                rightPanelOpen
                  ? "border-zinc-300 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              <PanelRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {saveError || exportError ? (
          <div className="flex items-center justify-between border-t border-red-200 bg-red-50 px-4 py-1.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            <span>{saveError ?? exportError}</span>
            <button
              type="button"
              onClick={() => {
                clearSaveError();
                setExportError(null);
              }}
              aria-label="Dismiss error"
              className="rounded p-0.5 hover:bg-red-100 dark:hover:bg-red-900/40"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}
      </header>
  );
}