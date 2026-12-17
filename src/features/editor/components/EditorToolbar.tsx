import { useReactFlow } from '@xyflow/react';
import {
  ArrowLeft,
  Check,
  CircleDot,
  Grid3x3,
  Layers,
  Magnet,
  Map as MapIcon,
  Maximize2,
  Moon,
  PanelLeft,
  PanelRight,
  Sun,
  Trash,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { useEditorStore } from '@/stores/useEditorStore';
import type { ConnectorType } from '@/types/diagram';

const CONNECTOR_OPTIONS: { value: ConnectorType; label: string }[] = [
  { value: 'smoothstep', label: 'Orthogonal' },
  { value: 'default', label: 'Bezier' },
  { value: 'straight', label: 'Straight' },
  { value: 'step', label: 'Step' }
];

export function EditorToolbar() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();

  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const returnToDashboard = useAppStore((state) => state.returnToDashboard);

  const documentName = useEditorStore((state) => state.documentName);
  const saveStatus = useEditorStore((state) => state.saveStatus);
  const selectedNodeIds = useEditorStore((state) => state.selectedNodeIds);
  const selectedEdgeIds = useEditorStore((state) => state.selectedEdgeIds);
  const showGrid = useEditorStore((state) => state.showGrid);
  const snapToGrid = useEditorStore((state) => state.snapToGrid);
  const showMiniMap = useEditorStore((state) => state.showMiniMap);
  const defaultConnectorType = useEditorStore((state) => state.defaultConnectorType);
  const leftSidebarOpen = useEditorStore((state) => state.leftSidebarOpen);
  const rightPanelOpen = useEditorStore((state) => state.rightPanelOpen);

  const setDocumentName = useEditorStore((state) => state.setDocumentName);
  const deleteSelected = useEditorStore((state) => state.deleteSelected);
  const toggleGrid = useEditorStore((state) => state.toggleGrid);
  const toggleSnapToGrid = useEditorStore((state) => state.toggleSnapToGrid);
  const toggleMiniMap = useEditorStore((state) => state.toggleMiniMap);
  const toggleLeftSidebar = useEditorStore((state) => state.toggleLeftSidebar);
  const toggleRightPanel = useEditorStore((state) => state.toggleRightPanel);
  const setDefaultConnectorType = useEditorStore((state) => state.setDefaultConnectorType);

  const hasSelection = selectedNodeIds.length > 0 || selectedEdgeIds.length > 0;
  const isDark = theme === 'dark';

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-white px-3 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={returnToDashboard}
          title="Back to Dashboard"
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
              ? 'border-zinc-300 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100'
              : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
          }`}
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <input
          type="text"
          value={documentName}
          onChange={(event) => setDocumentName(event.target.value)}
          aria-label="Diagram title"
          className="h-8 w-44 rounded-md border border-transparent bg-transparent px-2 text-sm font-medium text-zinc-900 hover:border-zinc-200 focus:border-zinc-400 focus:bg-white focus:outline-none dark:text-zinc-100 dark:hover:border-zinc-700 dark:focus:border-zinc-600 dark:focus:bg-zinc-900 sm:w-56"
        />

        <span
          className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
          title="Document status"
        >
          {saveStatus === 'saved' ? (
            <>
              <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              Saved
            </>
          ) : (
            <>
              <CircleDot className="h-3 w-3 text-amber-500" />
              Unsaved
            </>
          )}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <label className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="hidden md:inline">Connector</span>
          <select
            value={defaultConnectorType}
            onChange={(event) => setDefaultConnectorType(event.target.value as ConnectorType)}
            aria-label="Default connector type"
            className="h-8 rounded-md border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-700 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {CONNECTOR_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

        <button
          type="button"
          onClick={deleteSelected}
          disabled={!hasSelection}
          aria-label="Delete selected elements"
          title="Delete selected"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-red-950/40 dark:hover:text-red-400"
        >
          <Trash className="h-3.5 w-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

        <button
          type="button"
          onClick={() => void zoomOut({ duration: 150 })}
          aria-label="Zoom out"
          title="Zoom out"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => void zoomIn({ duration: 150 })}
          aria-label="Zoom in"
          title="Zoom in"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => void fitView({ padding: 0.2, duration: 200 })}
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
              ? 'border-zinc-300 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100'
              : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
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
              ? 'border-zinc-300 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100'
              : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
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
              ? 'border-zinc-300 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100'
              : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
          }`}
        >
          <MapIcon className="h-3.5 w-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

        <button
          type="button"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Light mode' : 'Dark mode'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={toggleRightPanel}
          aria-pressed={rightPanelOpen}
          aria-label="Toggle properties panel"
          title="Toggle properties panel"
          className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
            rightPanelOpen
              ? 'border-zinc-300 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100'
              : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
          }`}
        >
          <PanelRight className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}