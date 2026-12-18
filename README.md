# Diagram Studio (`draw-flow`)

An offline-first desktop diagramming application built with **Electron**, **React 19**, **TypeScript**, **React Flow (`@xyflow/react`)**, **Zustand**, **Tailwind CSS v4**, and **SQLite** (`node:sqlite`).

Users can create, organize, edit, group, align, and export flowcharts, UML diagrams, ERDs, system architectures, network topologies, and freeform diagrams—stored locally as `.dgm` JSON files indexed by an embedded SQLite database with two-tier auto-save and crash recovery.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
  - [Process & Security Model](#process--security-model)
  - [IPC Surface (`window.diagramStudio`)](#ipc-surface-windowdiagramstudio)
  - [State Management](#state-management)
- [Data Persistence & Crash Recovery](#data-persistence--crash-recovery)
  - [Storage Layout](#storage-layout)
  - [Two-Tier Auto-Save & Recovery Flow](#two-tier-auto-save--recovery-flow)
  - [Document Schema & Migration](#document-schema--migration)
- [Core Features & Implementation Details](#core-features--implementation-details)
  - [Dashboard & Workspace](#dashboard--workspace)
  - [Shape Catalog & Rendering](#shape-catalog--rendering)
  - [Canvas Interactions, Custom Node & Editable Connectors](#canvas-interactions-custom-node--editable-connectors)
  - [Custom SVG MiniMap](#custom-svg-minimap)
  - [Layout, Grouping & Clipboard Tools](#layout-grouping--clipboard-tools)
  - [Context-Sensitive Properties Inspector](#context-sensitive-properties-inspector)
  - [Keyboard Shortcuts](#keyboard-shortcuts)
  - [JSON Export](#json-export)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Scripts](#scripts)
- [Testing & Type Checking](#testing--type-checking)

---

## Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Desktop Runtime | **Electron** (`^45.8.1`), **electron-vite** (`^6.0.0`) | Multi-process desktop shell and Vite-powered main/preload/renderer bundling |
| UI Framework | **React** (`^19.3.1`), **Lucide React** (`^1.93.0`) | Component UI and iconography |
| Diagram Canvas | **@xyflow/react** (`^13.1.0`) | Interactive infinite canvas, draggable/reconnectable edges, custom SVG minimap, handles, and `NodeResizer` |
| State Management | **Zustand** (`^5.1.0`) | App navigation/projects (`useAppStore`), editor state (`useEditorStore`), undo/redo (`useHistoryStore`) |
| Styling | **Tailwind CSS** (`^4.3.5` via `@tailwindcss/vite`) | Utility-first styling with class-based dark mode (`.dark`) |
| Validation | **Zod** (`^4.6.7`) | Strict runtime validation and migration for `.dgm` documents and IPC export payloads |
| Local Database | **Node.js `node:sqlite` (`DatabaseSync`)** | Embedded SQLite (WAL mode) for project metadata and crash-recovery snapshots |
| Language & Tests | **TypeScript** (`^7.0.2`), **Vitest** (`^5.1.2`) | Strict type checking (split Node/Web configs) and unit testing |

---

## Architecture Overview

`electron-vite.config.ts` builds three distinct targets:

1. **Main (`electron/main.ts`)** → `./out/main/index.js`
2. **Preload (`electron/preload.ts`)** → `./out/preload/index.js`
3. **Renderer (`src/index.html` / `src/main.tsx`)** → `./out/renderer/`

### Process & Security Model

- **Sandboxed Renderer (`electron/main.ts`)**: `BrowserWindow` (1280×800, minimum 960×640) runs with `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webSecurity: true`, and `allowRunningInsecureContent: false`.
- **Content Security Policy**: Applied dynamically via `session.defaultSession.webRequest.onHeadersReceived`. Production locks `script-src 'self'` and `connect-src 'self'`; development allows the `ELECTRON_RENDERER_URL` origin and its WebSocket HMR endpoint.
- **Navigation Guards**: `setWindowOpenHandler` denies new windows, and `will-navigate` blocks external navigation outside the dev server origin.
- **Path Allowlisting (`electron/services/diagramFiles.ts`)**: Main-process file reads and atomic writes reject unapproved paths. Only files inside the managed `userData/diagrams/` directory or paths explicitly approved during the session (via Open Dialog, Save As, or existing SQLite project records) can be accessed. Project IDs are validated against `/^[a-zA-Z0-9_-]{1,80}$/`.

### IPC Surface (`window.diagramStudio`)

Channel constants and TypeScript contracts live in `electron/ipc/channels.ts`, exposed to the renderer via `contextBridge.exposeInMainWorld("diagramStudio", api)` (`electron/preload.ts`) and typed globally in `src/types/electron.d.ts`:

| Namespace | Channels | Handler Module |
| --- | --- | --- |
| `system` | `system:get-app-info`, `system:ping` | `electron/ipc/system.ipc.ts` |
| `projects` | `projects:list`, `projects:create`, `projects:open`, `projects:open-dialog`, `projects:save`, `projects:save-as`, `projects:rename`, `projects:toggle-favorite`, `projects:delete`, `projects:save-recovery`, `projects:list-recovery`, `projects:clear-recovery` | `electron/ipc/projects.ipc.ts` |
| `export` | `export:save-file` | `electron/ipc/export.ipc.ts` |

### State Management

The renderer splits state across three Zustand stores in `src/stores/`:

- **`useAppStore` (`src/stores/useAppStore.ts`)**: Manages top-level view switching (`dashboard` vs `editor`), active dashboard sidebar tab, search query, theme (`light` | `dark` | `system`), user profile metadata, persisted project list, recovery snapshots, and IPC calls via `src/features/projects/projectService.ts`.
- **`useEditorStore` (`src/stores/useEditorStore.ts`)**: Owns the active `DiagramDocument` (`nodes`, `edges`, `viewport`, `saveStatus`), selection state, clipboard buffer, canvas preferences (`showGrid`, `snapToGrid`, `gridSize`, `showMiniMap`, `defaultConnectorType`, panel visibility), grouping/alignment/nudging actions, and save/recovery triggers.
- **`useHistoryStore` (`src/stores/useHistoryStore.ts`)**: Maintains deep-cloned `{ nodes, edges }` snapshots (`past` and `future` stacks capped at `maxDepth = 50`). Snapshots are pushed explicitly before mutations (node addition, deletion, connection, drag start, resize start, property changes, grouping, alignment, and paste/duplicate).

---

## Data Persistence & Crash Recovery

### Storage Layout

All local state is stored under Electron's `app.getPath("userData")` directory:

- **SQLite Database (`diagram-studio.db`)** managed by `electron/services/projectDb.ts` with `PRAGMA journal_mode = WAL`:
  - `projects`: `id`, `name`, `category`, `file_path`, `node_count`, `is_favorite`, `created_at`, `updated_at`
  - `recovery_snapshots`: `document_id`, `name`, `document_json`, `updated_at`
- **Diagram Files (`diagrams/<id>.dgm`)** managed by `electron/services/diagramFiles.ts`:
  - JSON files written atomically by writing `<targetPath>.tmp` and renaming with `renameSync`.
  - Files saved via **Save As** (`projects:save-as`) or opened via **Open** (`projects:open-dialog`) can reside anywhere on disk and are registered in the `projects` table.

### Two-Tier Auto-Save & Recovery Flow

In `src/features/editor/components/EditorPage.tsx`, `EditorWorkspace` watches `saveStatus` and `updatedAt`:

1. **Tier 1 — Crash Recovery Snapshot (`1,200 ms` debounce)**: When `saveStatus === "unsaved"`, `writeRecoverySnapshot()` persists the serialized document JSON to SQLite (`recovery_snapshots`).
2. **Tier 2 — Full Document Auto-Save (`4,000 ms` idle debounce)**: `saveDocument()` atomically writes the `.dgm` file, updates the `projects` row, and clears the corresponding `recovery_snapshots` entry.
3. **Recovery Prompt**: When `DashboardPage` mounts (`initializePersistence()`), any remaining `recovery_snapshots` trigger an amber banner allowing the user to **Restore** (opening the unsaved snapshot directly into the editor marked `unsaved`) or **Discard** it.

### Document Schema & Migration

`src/features/projects/diagramSchema.ts` defines `CURRENT_DIAGRAM_VERSION = 1` and `DiagramDocumentSchema` using Zod:

```ts
interface DiagramDocument {
  id: string;
  name: string;
  version: number; // 1
  nodes: DiagramNode[]; // type: "shape", position, width, height, parentId?, extent?, zIndex?, data
  edges: DiagramEdge[]; // source, target, sourceHandle?, targetHandle?, type?, label?, data?
  viewport: { x: number; y: number; zoom: number };
  metadata: {
    category: DiagramCategory; // flowchart | uml | erd | architecture | network | mindmap | wireframe | freeform
    createdAt: string;
    updatedAt: string;
  };
}
```

`parseAndMigrateDiagramDocument` normalizes partial or legacy JSON payloads (filling missing `id`, `name`, `version`, `viewport`, or `metadata` defaults) before strict Zod validation, and rejects documents with versions newer than `CURRENT_DIAGRAM_VERSION`.

---

## Core Features & Implementation Details

### Dashboard & Workspace

- **Views (`src/features/dashboard/`)**: `Home`, `My Diagrams` (filterable by `DiagramCategory`), `Recent` (sorted by `updatedAt`), `Templates`, `Shared` (placeholder noting 100% offline operation), and `Settings` (theme toggle, local profile form, and live Electron/Chromium/platform info via `system:get-app-info`).
- **Project Actions (`ProjectCard.tsx`)**: Open into editor, inline rename (updates both SQLite and the `.dgm` file), favorite toggle, and delete (deletes managed `.dgm` files and SQLite records).
- **Templates & Starter Graphs**: `MOCK_TEMPLATES` (`mockDashboardData.ts`) provides 6 templates (`Blank Canvas`, `Process Flowchart`, `Microservices Architecture`, `Entity Relationship Model`, `UML Class Diagram`, `Product Mind Map`) whose starter nodes/edges are generated by `createStarterDocument` in `projectService.ts`.
- **Import (`DashboardHeader.tsx`)**: Triggers the native OS file dialog (`projects:open-dialog`) for `.dgm` and `.json` files, validates/migrates the JSON structure, links/registers the file in SQLite, and opens it directly in the editor.

### Shape Catalog & Rendering

`src/features/shapes/shapeCatalog.ts` registers **28 shape kinds** across **7 categories**:

- **Basic (`basic`)**: `rectangle`, `rounded-rectangle`, `circle`, `ellipse`, `diamond`, `triangle`, `hexagon`, `parallelogram`, `text`, `sticky-note`, `image`
- **Flowchart (`flowchart`)**: `fc-start-end`, `fc-process`, `fc-decision`, `fc-io`, `fc-document`, `fc-database`, `fc-subprocess`
- **UML (`uml`)**: `uml-class`, `uml-interface`, `uml-actor`
- **Database (`database`)**: `db-table`
- **Network (`network`)**: `net-server`, `net-cloud`, `net-router`
- **General (`general`)**: `gen-container`, `gen-callout`
- **Custom (`custom`)**: `custom-badge`

`ShapeVisual` (`src/features/shapes/ShapeSvg.tsx`) renders each shape using either scalable inline SVGs (`vectorEffect="non-scaling-stroke"`) or styled HTML containers, and is shared between live canvas nodes (`ShapeNode`) and `ShapeLibrarySidebar` thumbnails (`isThumbnail`).

### Canvas Interactions, Custom Node & Editable Connectors

- **Canvas (`DiagramCanvas.tsx`)**:
  - Drag-and-drop shapes from `ShapeLibrarySidebar` using MIME type `application/diagram-shape` (or click a shape tile for quick offset insertion).
  - `ConnectionMode.Loose` with 4 directional handles (`top`, `right`, `bottom`, `left`) on every node, plus `edgesReconnectable` (`onReconnect`) to drag connector endpoints onto different nodes or handles.
  - `SelectionMode.Partial` marquee selection (`Shift` + drag), multi-selection (`Meta` / `Ctrl` / `Shift`), `panOnScroll`, `zoomOnPinch`, zoom bounds `0.2x`–`3.0x`.
  - Double-click empty pane to zoom in; `Alt` + double-click (or double right-click within 500 ms) to zoom out.
- **Custom Node (`ShapeNode.tsx`)**:
  - Memoized `shape` node type featuring `NodeResizer`, opacity and CSS rotation support, automatic light text fallback (`#f4f4f5`) for transparent-fill shapes in dark mode, and double-click inline `<textarea>` editing (`Enter` commits, `Shift+Enter` inserts newline, `Escape` cancels, `stopPropagation` prevents accidental node deletion while typing).
- **Editable Connectors (`EditableEdge.tsx` & `edgePath.ts`)**:
  - Custom edge renderer registered across `smoothstep`, `default` (bezier), `straight`, and `step` connector types.
  - Selecting or hovering a connector reveals a draggable midpoint handle (`data.waypoint`) that bends/reroutes the connector in real time (respecting **Snap to Grid** when enabled); double-clicking the midpoint resets the custom bend.
  - Shared `getHandleAnchor` and `computeEditableEdgePath` helpers in `src/features/editor/utils/edgePath.ts` power both live canvas edges and the MiniMap.

### Custom SVG MiniMap

`DiagramMiniMap.tsx` renders an interactive `192×124` bottom-right SVG overview (toggled from the toolbar or Document Settings) that stays synchronized with the React Flow viewport and theme:

- Displays shape bounding boxes (including relative child positions inside grouped containers), truncated shape labels, and exact connector paths (`smoothstep`, `step`, `default`, `straight`, plus `waypoint` bends) using `edgePath.ts` with `vectorEffect="non-scaling-stroke"`.
- Supports clicking/dragging the MiniMap to pan the main canvas viewport and scrolling the mouse wheel over the MiniMap to zoom.

### Layout, Grouping & Clipboard Tools

Implemented in `src/features/editor/utils/layoutTools.ts` and `useEditorStore.ts`:

- **Grouping (`groupSelected` / `ungroupSelected`)**: Wraps 2+ top-level selected nodes in a `gen-container` parent node placed before its children in the node array (React Flow requirement), converting child coordinates to parent-relative coordinates with `extent: "parent"`. Ungrouping restores absolute canvas coordinates.
- **Alignment & Distribution**:
  - `alignNodes`: Aligns 2+ top-level selected nodes along `left`, `center`, `right`, `top`, `middle`, or `bottom`.
  - `distributeNodes`: Evenly spaces 3+ top-level selected nodes along `horizontal` or `vertical` axes.
- **Clipboard (`cloneSelectionForClipboard` / `instantiateClipboard`)**: Copies selected nodes, automatically includes children of selected group containers and internal edges connecting selected nodes, and remaps node IDs, edge endpoints, and `parentId` references on paste with an incremental `24px * pasteStep` offset.

### Context-Sensitive Properties Inspector

`PropertiesPanelShell.tsx` switches its right-hand inspector view dynamically based on the active selection:

1. **Single Node (`NodePropertiesPanel.tsx`)**: Label, `X`/`Y`/`Width`/`Height`, rotation slider (`0°–360°`), fill color + transparent toggle + swatches, border color/width/radius, opacity, drop shadow, and typography (font family, size, weight, color, alignment). Shows an **Ungroup** button if the selected node is a group container.
2. **Single Edge (`EdgePropertiesPanel.tsx`)**: Edge label, routing (`smoothstep`, `default`, `straight`, `step`), stroke color/swatches, stroke thickness (`1–6px`), line style (`solid`, `dashed`, `dotted`), and arrow markers (`none`, `end`, `both`).
3. **Multi-Selection (`MultiSelectionPanel.tsx`)**: Alignment buttons (6 axes), horizontal/vertical distribution (for 3+ top-level nodes), Group, Duplicate, and Delete.
4. **Empty Selection (`DocumentPropertiesPanel.tsx`)**: Document title, category & element counts, grid/snap/minimap toggles, grid size (`8px`, `16px`, `24px`, `32px`), default connector type, and live viewport zoom/pan controls.

### Keyboard Shortcuts

Wired in `src/features/editor/hooks/useEditorShortcuts.ts` and `DiagramCanvas.tsx` (shortcuts other than Save are suppressed while typing inside inputs/textareas):

| Shortcut | Action |
| --- | --- |
| `Ctrl/Cmd + S` | Save document (`.dgm`) |
| `Ctrl/Cmd + Shift + S` | Save As (`.dgm` file dialog) |
| `Ctrl/Cmd + Y` | Redo (Undo & Redo are also available on `EditorToolbar`) |
| `Ctrl/Cmd + C` / `Ctrl/Cmd + V` | Copy / Paste selection |
| `Ctrl/Cmd + D` | Duplicate selection |
| `Ctrl/Cmd + A` | Select all nodes and connectors |
| `Ctrl/Cmd + G` / `Ctrl/Cmd + Shift + G` | Group / Ungroup selection |
| `Ctrl/Cmd + +` / `Ctrl/Cmd + -` / `Ctrl/Cmd + 0` | Zoom in / Zoom out / Reset zoom to 100% |
| `Arrow Keys` | Nudge selected nodes (`2px`, or `gridSize` when `Shift` or Snap-to-Grid is enabled) |
| `Delete` / `Backspace` | Delete selected nodes/edges (via React Flow) |

### JSON Export

`EditorToolbar.tsx` uses `renderDocumentToJsonText` (`src/features/export/exportDiagram.ts`) and invokes `window.diagramStudio.export.saveFile` (`electron/ipc/export.ipc.ts`). The main process validates payload size (up to 25 MB) with Zod, sanitizes the suggested filename, prompts with a native `.json` Save Dialog, and writes the file atomically.

---

## Project Structure

```text
draw-flow/
├── electron/
│   ├── main.ts                     # Window creation, CSP headers, navigation guards, lifecycle
│   ├── preload.ts                  # contextBridge API exposure (window.diagramStudio)
│   ├── ipc/
│   │   ├── channels.ts             # IPC channel names & shared TypeScript interfaces
│   │   ├── export.ipc.ts           # JSON export save dialog & atomic write handler
│   │   ├── projects.ipc.ts         # CRUD, Open/Save As dialogs, recovery IPC handlers
│   │   └── system.ipc.ts           # App/runtime info & ping handlers
│   └── services/
│       ├── diagramFiles.ts         # .dgm validation, atomic I/O, path allowlisting
│       └── projectDb.ts            # node:sqlite WAL database & SQL queries
├── src/
│   ├── index.html                  # Renderer HTML shell
│   ├── index.css                   # Tailwind v4 import & .dark custom variant
│   ├── main.tsx                    # React root mount
│   ├── app/
│   │   └── App.tsx                 # View router (Dashboard vs Editor) & theme effect
│   ├── types/
│   │   ├── diagram.ts              # DiagramNode, DiagramEdge, DiagramDocument, ShapeKind
│   │   ├── electron.d.ts           # Window.diagramStudio type augmentation
│   │   └── project.ts              # Dashboard nav, theme, category, project & template types
│   ├── stores/
│   │   ├── useAppStore.ts          # App-level navigation, projects, recovery & theme state
│   │   ├── useEditorStore.ts       # Canvas graph, selection, clipboard, auto-save triggers
│   │   ├── useHistoryStore.ts      # Snapshot-based undo/redo stack (maxDepth: 50)
│   │   └── __tests__/
│   │       └── useHistoryStore.test.ts
│   └── features/
│       ├── dashboard/
│       │   ├── DashboardPage.tsx   # Dashboard shell, error & crash-recovery banners
│       │   ├── components/         # Header, Sidebar, Content, ProjectCard, TemplateCard
│       │   └── data/
│       │       └── mockDashboardData.ts # Category labels, profile defaults, templates
│       ├── editor/
│       │   ├── components/
│       │   │   ├── DiagramCanvas.tsx
│       │   │   ├── DiagramMiniMap.tsx # Custom SVG overview with shapes, labels & connectors
│       │   │   ├── EditorPage.tsx
│       │   │   ├── EditorToolbar.tsx
│       │   │   ├── PropertiesPanelShell.tsx
│       │   │   ├── ShapeLibrarySidebar.tsx
│       │   │   └── properties/     # Document, Node, Edge, and MultiSelection panels
│       │   ├── edges/
│       │   │   └── EditableEdge.tsx # Custom connector with draggable midpoint waypoint
│       │   ├── hooks/
│       │   │   └── useEditorShortcuts.ts
│       │   ├── nodes/
│       │   │   └── ShapeNode.tsx   # Custom React Flow node with Resizer & inline edit
│       │   └── utils/
│       │       ├── edgePath.ts     # Shared handle anchor & connector routing math
│       │       ├── layoutTools.ts  # Align, distribute, clipboard clone/instantiate
│       │       └── __tests__/
│       │           └── layoutTools.test.ts
│       ├── export/
│       │   └── exportDiagram.ts    # JSON serializer
│       ├── projects/
│       │   ├── diagramSchema.ts    # Zod schema & version migration (v1)
│       │   ├── projectService.ts   # IPC wrapper & template starter graph builder
│       │   └── __tests__/
│       │       └── diagramSchema.test.ts
│       └── shapes/
│           ├── shapeCatalog.ts     # 28 shape definitions & node factory
│           └── ShapeSvg.tsx        # SVG & container shape renderer
├── electron.vite.config.ts         # electron-vite build configuration
├── tsconfig.json                   # Root TS config (extends web)
├── tsconfig.node.json              # Main/preload/config TS settings
├── tsconfig.web.json               # Renderer TS settings (@/* -> src/*)
├── vitest.config.mts               # Vitest configuration (node environment)
└── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js** compatible with Electron 45 and built-in `node:sqlite` (Node 22.5+ / 24+)
- **npm**

### Scripts

Install dependencies:

```bash
npm install
```

Run the Electron app in development mode with Vite HMR:

```bash
npm run dev
```

Build main, preload, and renderer bundles into `out/`:

```bash
npm run build
```

Preview the production build in Electron:

```bash
npm run preview
```

---

## Testing & Type Checking

Run TypeScript type checking across both Node (`electron/`) and Web (`src/`) targets:

```bash
npm run typecheck
# or individually:
npm run typecheck:node
npm run typecheck:web
```

Run the Vitest unit test suite (`layoutTools`, `useHistoryStore`, and `diagramSchema`):

```bash
npm test
# or watch mode:
npm run test:watch
```
