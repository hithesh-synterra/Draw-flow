import {
  addEdge,
  MarkerType,
  type Connection,
  EdgeMarkerType,
  type OnConnect,
  type OnEdgesChange,
  type OnNodesChange,
  type Viewport,
} from "@xyflow/react";
import { create } from "zustand";
import { createDiagramNode } from "@/features/shapes/shapeCatalog";
import type {
  ConnectorType,
  DiagramEdge,
  DiagramEdgeData,
  DiagramNode,
  DiagramNodeData,
  SaveStatus,
  ShapeKind,
} from "@/types/diagram";
import type { DiagramCategory, DiagramProject } from "@/types/project";

interface EditorState {
  documentId: string;
  documentName: string;
  documentCategory: DiagramCategory;
  createdAt: string;
  updatedAt: string;
  saveStatus: SaveStatus;

  nodes: DiagramNode[];
  edges: DiagramEdge[];
  viewport: Viewport;
  selectedNodeIds: string[];
  selectedEdgeIds: string[];

  showGrid: boolean;
  snapToGrid: boolean;
  gridSize: number;
  showMiniMap: boolean;
  defaultConnectorType: ConnectorType;
  leftSidebarOpen: boolean;
  rightPanelOpen: boolean;

  updateNodeData: (nodeId: string, patch: Partial<DiagramNodeData>) => void;
  updateNodeGeometry: (
    nodeId: string,
    patch: { x?: number; y?: number; width?: number; height?: number },
  ) => void;
  updateEdgeProperties: (
    edgeId: string,
    patch: Partial<DiagramEdgeData> & { label?: string },
  ) => void;
  setGridSize: (size: number) => void;
  loadProject: (project: DiagramProject) => void;
  setDocumentName: (name: string) => void;
  onNodesChange: OnNodesChange<DiagramNode>;
  onEdgesChange: OnEdgesChange<DiagramEdge>;
  onConnect: OnConnect;
  addNodeAt: (shape: ShapeKind, position: { x: number; y: number }) => void;
  deleteSelected: () => void;
  setSelection: (nodeIds: string[], edgeIds: string[]) => void;
  setViewport: (viewport: Viewport) => void;
  toggleGrid: () => void;
  toggleSnapToGrid: () => void;
  toggleMiniMap: () => void;
  toggleLeftSidebar: () => void;
  toggleRightPanel: () => void;
  setDefaultConnectorType: (type: ConnectorType) => void;
  markSaved: () => void;
}

function createInitialGraph(project: DiagramProject): {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
} {
  if (project.nodeCount === 0) {
    return { nodes: [], edges: [] };
  }

  if (project.category === "flowchart") {
    const start = createDiagramNode("fc-start-end", { x: 220, y: 80 }, "Start");
    const process = createDiagramNode(
      "fc-process",
      { x: 214, y: 200 },
      "Validate Input",
    );
    const decision = createDiagramNode(
      "fc-decision",
      { x: 226, y: 330 },
      "Approved?",
    );

    return {
      nodes: [start, process, decision],
      edges: [
        createStyledEdge(start.id, process.id, "smoothstep"),
        createStyledEdge(process.id, decision.id, "smoothstep"),
      ],
    };
  }

  if (project.category === "erd") {
    const users = createDiagramNode("db-table", { x: 140, y: 140 }, "users");
    const diagrams = createDiagramNode(
      "db-table",
      { x: 420, y: 140 },
      "diagrams",
    );
    return {
      nodes: [users, diagrams],
      edges: [createStyledEdge(users.id, diagrams.id, "smoothstep", "1 : N")],
    };
  }

  const client = createDiagramNode(
    "rounded-rectangle",
    { x: 120, y: 140 },
    "Desktop Client",
  );
  const service = createDiagramNode(
    "net-server",
    { x: 380, y: 136 },
    "Core Engine",
  );
  const storage = createDiagramNode(
    "fc-database",
    { x: 630, y: 128 },
    "Local Store",
  );

  return {
    nodes: [client, service, storage],
    edges: [
      createStyledEdge(client.id, service.id, "smoothstep"),
      createStyledEdge(service.id, storage.id, "smoothstep"),
    ],
  };
}

const DEFAULT_EDGE_DATA: DiagramEdgeData = {
  strokeColor: "#52525b",
  strokeWidth: 1.5,
  lineStyle: "solid",
  arrowType: "end",
  connectorType: "smoothstep",
};

function buildEdgePresentation(
  data: DiagramEdgeData,
): Pick<DiagramEdge, "type" | "style" | "markerStart" | "markerEnd" | "labelStyle" | "labelBgStyle" | "labelBgPadding" | "labelBgBorderRadius"> {
  const strokeDasharray =
    data.lineStyle === "dashed"
      ? "6 4"
      : data.lineStyle === "dotted"
        ? "2 4"
        : undefined;

  const marker: EdgeMarkerType = {
    type: MarkerType.ArrowClosed,
    color: data.strokeColor,
    width: 18,
    height: 18,
  };

  return {
    type: data.connectorType,
    style: {
      stroke: data.strokeColor,
      strokeWidth: data.strokeWidth,
      strokeDasharray,
    },
    markerStart: data.arrowType === "both" ? marker : undefined,
    markerEnd:
      data.arrowType === "end" || data.arrowType === "both"
        ? marker
        : undefined,
    labelStyle: {
      fill: "#18181b",
      fontSize: 11,
      fontWeight: 500,
    },
    labelBgStyle: {
      fill: "#ffffff",
      fillOpacity: 0.92,
      stroke: "#e4e4e7",
      strokeWidth: 1,
    },
    labelBgPadding: [6, 3],
    labelBgBorderRadius: 4,
  };
}

function createStyledEdge(
  source: string,
  target: string,
  connectorType: ConnectorType,
  label?: string,
  sourceHandle?: string | null,
  targetHandle?: string | null,
): DiagramEdge {
  const data: DiagramEdgeData = {
    ...DEFAULT_EDGE_DATA,
    connectorType,
  };

  return {
    id: `edge_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    source,
    target,
    sourceHandle: sourceHandle ?? undefined,
    targetHandle: targetHandle ?? undefined,
    label,
    data,
    ...buildEdgePresentation(data),
  };
}

export const useEditorStore = create<EditorState>((set) => ({
      updateNodeData: (nodeId, patch) =>
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                ...patch,
              },
            }
          : node,
      ),
      updatedAt: new Date().toISOString(),
      saveStatus: "unsaved",
    })),

  updateNodeGeometry: (nodeId, patch) =>
    set((state) => ({
      nodes: state.nodes.map((node) => {
        if (node.id !== nodeId) {
          return node;
        }

        const nextWidth =
          patch.width !== undefined ? Math.max(40, patch.width) : node.width;
        const nextHeight =
          patch.height !== undefined ? Math.max(28, patch.height) : node.height;

        return {
          ...node,
          position: {
            x: patch.x !== undefined ? patch.x : node.position.x,
            y: patch.y !== undefined ? patch.y : node.position.y,
          },
          width: nextWidth,
          height: nextHeight,
        };
      }),
      updatedAt: new Date().toISOString(),
      saveStatus: "unsaved",
    })),

  updateEdgeProperties: (edgeId, patch) =>
    set((state) => ({
      edges: state.edges.map((edge) => {
        if (edge.id !== edgeId) {
          return edge;
        }

        const { label, ...dataPatch } = patch;
        const nextData: DiagramEdgeData = {
          ...(edge.data ?? DEFAULT_EDGE_DATA),
          ...dataPatch,
        };

        const nextLabel =
          label !== undefined
            ? label.trim().length > 0
              ? label
              : undefined
            : edge.label;

        return {
          ...edge,
          label: nextLabel,
          data: nextData,
          ...buildEdgePresentation(nextData),
        };
      }),
      updatedAt: new Date().toISOString(),
      saveStatus: "unsaved",
    })),

  setGridSize: (gridSize) =>
    set({
      gridSize: Math.min(64, Math.max(4, gridSize)),
    }),
  documentId: "untitled",
  documentName: "Untitled Diagram",
  documentCategory: "freeform",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  saveStatus: "saved",

  nodes: [],
  edges: [],
  viewport: { x: 0, y: 0, zoom: 1 },
  selectedNodeIds: [],
  selectedEdgeIds: [],

  showGrid: true,
  snapToGrid: false,
  gridSize: 16,
  showMiniMap: true,
  defaultConnectorType: "smoothstep",
  leftSidebarOpen: true,
  rightPanelOpen: true,

  loadProject: (project) => {
    const initial = createInitialGraph(project);
    set({
      documentId: project.id,
      documentName: project.name,
      documentCategory: project.category,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      saveStatus: "saved",
      nodes: initial.nodes,
      edges: initial.edges,
      viewport: { x: 0, y: 0, zoom: 1 },
      selectedNodeIds: [],
      selectedEdgeIds: [],
    });
  },

  setDocumentName: (name) =>
    set({
      documentName: name,
      updatedAt: new Date().toISOString(),
      saveStatus: "unsaved",
    }),

  onNodesChange: (changes) =>
    set((state) => ({
      nodes: changes.applyTo(state.nodes),
      updatedAt: new Date().toISOString(),
      saveStatus: "unsaved",
    })),

  onEdgesChange: (changes) =>
    set((state) => ({
      edges: changes.applyTo(state.edges),
      updatedAt: new Date().toISOString(),
      saveStatus: "unsaved",
    })),

  onConnect: (connection: Connection) =>
    set((state) => {
      if (!connection.source || !connection.target) {
        return state;
      }

      const newEdge = createStyledEdge(
        connection.source,
        connection.target,
        state.defaultConnectorType,
        undefined,
        connection.sourceHandle,
        connection.targetHandle,
      );

      return {
        edges: addEdge(newEdge, state.edges),
        updatedAt: new Date().toISOString(),
        saveStatus: "unsaved",
      };
    }),

  addNodeAt: (shape, position) =>
    set((state) => {
      const node = createDiagramNode(shape, position);
      return {
        nodes: [...state.nodes, node],
        selectedNodeIds: [node.id],
        selectedEdgeIds: [],
        updatedAt: new Date().toISOString(),
        saveStatus: "unsaved",
      };
    }),

  deleteSelected: () =>
    set((state) => {
      const selectedNodes = new Set(state.selectedNodeIds);
      const selectedEdges = new Set(state.selectedEdgeIds);

      if (selectedNodes.size === 0 && selectedEdges.size === 0) {
        return state;
      }

      return {
        nodes: state.nodes.filter((node) => !selectedNodes.has(node.id)),
        edges: state.edges.filter(
          (edge) =>
            !selectedEdges.has(edge.id) &&
            !selectedNodes.has(edge.source) &&
            !selectedNodes.has(edge.target),
        ),
        selectedNodeIds: [],
        selectedEdgeIds: [],
        updatedAt: new Date().toISOString(),
        saveStatus: "unsaved",
      };
    }),

  setSelection: (nodeIds, edgeIds) =>
    set({
      selectedNodeIds: nodeIds,
      selectedEdgeIds: edgeIds,
    }),

  setViewport: (viewport) => set({ viewport }),

  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
  toggleSnapToGrid: () => set((state) => ({ snapToGrid: !state.snapToGrid })),
  toggleMiniMap: () => set((state) => ({ showMiniMap: !state.showMiniMap })),
  toggleLeftSidebar: () =>
    set((state) => ({ leftSidebarOpen: !state.leftSidebarOpen })),
  toggleRightPanel: () =>
    set((state) => ({ rightPanelOpen: !state.rightPanelOpen })),
  setDefaultConnectorType: (defaultConnectorType) =>
    set({ defaultConnectorType }),
  markSaved: () => set({ saveStatus: "saved" }),
}));
