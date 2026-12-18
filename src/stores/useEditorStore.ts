import {
  addEdge,
  MarkerType,
  reconnectEdge,
  type Connection,
  type EdgeMarkerType,
  type OnConnect,
  type OnEdgesChange,
  type OnNodesChange,
  type OnReconnect,
  type Viewport,
} from "@xyflow/react";
import { CURRENT_DIAGRAM_VERSION } from "@/features/projects/diagramSchema";
import {
  saveCrashRecovery,
  savePersistedDiagram,
  savePersistedDiagramAs,
} from "@/features/projects/projectService";
import { useAppStore } from "@/stores/useAppStore";
import type { DiagramDocument } from "@/types/diagram";
import { create } from "zustand";
import {
  alignNodes,
  cloneSelectionForClipboard,
  distributeNodes,
  instantiateClipboard,
  type ClipboardPayload,
  type DistributionAxis,
  type NodeAlignment,
} from "@/features/editor/utils/layoutTools";
import { createDiagramNode } from "@/features/shapes/shapeCatalog";
import { useHistoryStore } from "@/stores/useHistoryStore";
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
  saveError: string | null;

  nodes: DiagramNode[];
  edges: DiagramEdge[];
  viewport: Viewport;
  selectedNodeIds: string[];
  selectedEdgeIds: string[];

  clipboard: ClipboardPayload | null;
  pasteCount: number;

  showGrid: boolean;
  snapToGrid: boolean;
  gridSize: number;
  showMiniMap: boolean;
  defaultConnectorType: ConnectorType;
  leftSidebarOpen: boolean;
  rightPanelOpen: boolean;

  loadProject: (project: DiagramProject) => void;
  setDocumentName: (name: string) => void;
  onNodesChange: OnNodesChange<DiagramNode>;
  onEdgesChange: OnEdgesChange<DiagramEdge>;
  onConnect: OnConnect;
  onReconnect: OnReconnect<DiagramEdge>;
  addNodeAt: (shape: ShapeKind, position: { x: number; y: number }) => void;
  deleteSelected: () => void;
  setSelection: (nodeIds: string[], edgeIds: string[]) => void;
  selectAll: () => void;
  setViewport: (viewport: Viewport) => void;
  toggleGrid: () => void;
  toggleSnapToGrid: () => void;
  toggleMiniMap: () => void;
  toggleLeftSidebar: () => void;
  toggleRightPanel: () => void;
  setDefaultConnectorType: (type: ConnectorType) => void;
  markSaved: () => void;

  updateNodeData: (nodeId: string, patch: Partial<DiagramNodeData>) => void;
  updateNodeGeometry: (
    nodeId: string,
    patch: { x?: number; y?: number; width?: number; height?: number },
  ) => void;
  updateEdgeProperties: (
    edgeId: string,
    patch: Partial<DiagramEdgeData> & { label?: string },
  ) => void;
  updateEdgeWaypoint: (
    edgeId: string,
    waypoint: { x: number; y: number } | undefined,
  ) => void;
  setGridSize: (size: number) => void;

  recordHistorySnapshot: () => void;
  undo: () => void;
  redo: () => void;
  copySelected: () => void;
  pasteClipboard: () => void;
  duplicateSelected: () => void;
  groupSelected: () => void;
  ungroupSelected: () => void;
  alignSelected: (alignment: NodeAlignment) => void;
  distributeSelected: (axis: DistributionAxis) => void;
  nudgeSelected: (dx: number, dy: number) => void;
  loadDocument: (document: DiagramDocument, initialStatus?: SaveStatus) => void;
  toDiagramDocument: () => DiagramDocument;
  saveDocument: () => Promise<void>;
  saveDocumentAs: () => Promise<void>;
  writeRecoverySnapshot: () => Promise<void>;
  clearSaveError: () => void;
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
): Pick<
  DiagramEdge,
  | "type"
  | "animated"
  | "style"
  | "markerStart"
  | "markerEnd"
  | "labelStyle"
  | "labelBgStyle"
  | "labelBgPadding"
  | "labelBgBorderRadius"
> {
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
    animated: Boolean(data.animated),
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

function pushCurrentHistory(nodes: DiagramNode[], edges: DiagramEdge[]): void {
  useHistoryStore.getState().pushSnapshot({ nodes, edges });
}

function hydrateLoadedEdges(edges: DiagramEdge[]): DiagramEdge[] {
  return edges.map((edge) => {
    const connectorType: ConnectorType =
      edge.data?.connectorType ??
      (edge.type as ConnectorType | undefined) ??
      "smoothstep";
    const data: DiagramEdgeData = {
      ...DEFAULT_EDGE_DATA,
      ...edge.data,
      connectorType,
    };

    return {
      ...edge,
      data,
      ...buildEdgePresentation(data),
    };
  });
}

export const useEditorStore = create<EditorState>((set, get) => ({
  documentId: "untitled",
  documentName: "Untitled Diagram",
  documentCategory: "freeform",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  saveStatus: "saved",
  saveError: null,

  nodes: [],
  edges: [],
  viewport: { x: 0, y: 0, zoom: 1 },
  selectedNodeIds: [],
  selectedEdgeIds: [],

  clipboard: null,
  pasteCount: 0,

  showGrid: true,
  snapToGrid: false,
  gridSize: 16,
  showMiniMap: true,
  defaultConnectorType: "smoothstep",
  leftSidebarOpen: true,
  rightPanelOpen: true,

  loadProject: (project) => {
    const initial = createInitialGraph(project);
    useHistoryStore.getState().clearHistory();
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
    set((state) => {
      const changeList = changes.toArray();
      const hasRemove = changeList.some((change) => change.type === "remove");
      const hasMutation = changeList.some(
        (change) =>
          change.type !== "select" &&
          !(change.type === "dimensions" && !change.resizing),
      );

      if (hasRemove) {
        pushCurrentHistory(state.nodes, state.edges);
      }

      return {
        nodes: changes.applyTo(state.nodes),
        ...(hasMutation
          ? {
              updatedAt: new Date().toISOString(),
              saveStatus: "unsaved" as const,
            }
          : {}),
      };
    }),

  onEdgesChange: (changes) =>
    set((state) => {
      const changeList = changes.toArray();
      const hasRemove = changeList.some((change) => change.type === "remove");
      const hasMutation = changeList.some((change) => change.type !== "select");

      if (hasRemove) {
        pushCurrentHistory(state.nodes, state.edges);
      }

      return {
        edges: changes.applyTo(state.edges),
        ...(hasMutation
          ? {
              updatedAt: new Date().toISOString(),
              saveStatus: "unsaved" as const,
            }
          : {}),
      };
    }),

  onConnect: (connection: Connection) =>
    set((state) => {
      if (!connection.source || !connection.target) {
        return state;
      }

      pushCurrentHistory(state.nodes, state.edges);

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

  onReconnect: (oldEdge, newConnection) =>
    set((state) => {
      pushCurrentHistory(state.nodes, state.edges);
      return {
        edges: reconnectEdge(oldEdge, newConnection, state.edges),
        updatedAt: new Date().toISOString(),
        saveStatus: "unsaved",
      };
    }),

  addNodeAt: (shape, position) =>
    set((state) => {
      pushCurrentHistory(state.nodes, state.edges);
      const node = createDiagramNode(shape, position);
      const deselected = state.nodes.map((item) =>
        item.selected ? { ...item, selected: false } : item,
      );

      return {
        nodes: [...deselected, { ...node, selected: true }],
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

      // Include children of any deleted group containers
      for (const node of state.nodes) {
        if (node.parentId && selectedNodes.has(node.parentId)) {
          selectedNodes.add(node.id);
        }
      }

      pushCurrentHistory(state.nodes, state.edges);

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

  selectAll: () =>
    set((state) => ({
      nodes: state.nodes.map((node) => ({ ...node, selected: true })),
      edges: state.edges.map((edge) => ({ ...edge, selected: true })),
      selectedNodeIds: state.nodes.map((node) => node.id),
      selectedEdgeIds: state.edges.map((edge) => edge.id),
    })),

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

  updateNodeData: (nodeId, patch) =>
    set((state) => {
      pushCurrentHistory(state.nodes, state.edges);
      return {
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
      };
    }),

  updateNodeGeometry: (nodeId, patch) =>
    set((state) => {
      pushCurrentHistory(state.nodes, state.edges);
      return {
        nodes: state.nodes.map((node) => {
          if (node.id !== nodeId) {
            return node;
          }

          const nextWidth =
            patch.width !== undefined ? Math.max(40, patch.width) : node.width;
          const nextHeight =
            patch.height !== undefined
              ? Math.max(28, patch.height)
              : node.height;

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
      };
    }),

  updateEdgeProperties: (edgeId, patch) =>
    set((state) => {
      pushCurrentHistory(state.nodes, state.edges);
      return {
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
      };
    }),

  updateEdgeWaypoint: (edgeId, waypoint) =>
    set((state) => ({
      edges: state.edges.map((edge) => {
        if (edge.id !== edgeId) {
          return edge;
        }

        const nextData: DiagramEdgeData = {
          ...(edge.data ?? DEFAULT_EDGE_DATA),
          waypoint,
        };

        return {
          ...edge,
          data: nextData,
        };
      }),
      updatedAt: new Date().toISOString(),
      saveStatus: "unsaved",
    })),

  setGridSize: (gridSize) =>
    set({
      gridSize: Math.min(64, Math.max(4, gridSize)),
    }),

  recordHistorySnapshot: () => {
    const { nodes, edges } = get();
    pushCurrentHistory(nodes, edges);
  },

  undo: () =>
    set((state) => {
      const restored = useHistoryStore.getState().stepUndo({
        nodes: state.nodes,
        edges: state.edges,
      });

      if (!restored) {
        return state;
      }

      return {
        nodes: restored.nodes,
        edges: restored.edges,
        selectedNodeIds: restored.nodes
          .filter((node) => node.selected)
          .map((node) => node.id),
        selectedEdgeIds: restored.edges
          .filter((edge) => edge.selected)
          .map((edge) => edge.id),
        updatedAt: new Date().toISOString(),
        saveStatus: "unsaved",
      };
    }),

  redo: () =>
    set((state) => {
      const restored = useHistoryStore.getState().stepRedo({
        nodes: state.nodes,
        edges: state.edges,
      });

      if (!restored) {
        return state;
      }

      return {
        nodes: restored.nodes,
        edges: restored.edges,
        selectedNodeIds: restored.nodes
          .filter((node) => node.selected)
          .map((node) => node.id),
        selectedEdgeIds: restored.edges
          .filter((edge) => edge.selected)
          .map((edge) => edge.id),
        updatedAt: new Date().toISOString(),
        saveStatus: "unsaved",
      };
    }),

  copySelected: () =>
    set((state) => {
      if (state.selectedNodeIds.length === 0) {
        return state;
      }

      const payload = cloneSelectionForClipboard(
        state.nodes,
        state.edges,
        state.selectedNodeIds,
      );

      return {
        clipboard: payload,
        pasteCount: 0,
      };
    }),

  pasteClipboard: () =>
    set((state) => {
      if (!state.clipboard || state.clipboard.nodes.length === 0) {
        return state;
      }

      pushCurrentHistory(state.nodes, state.edges);
      const nextStep = state.pasteCount + 1;
      const instantiated = instantiateClipboard(state.clipboard, nextStep);

      const clearedNodes = state.nodes.map((node) =>
        node.selected ? { ...node, selected: false } : node,
      );
      const clearedEdges = state.edges.map((edge) =>
        edge.selected ? { ...edge, selected: false } : edge,
      );

      return {
        nodes: [...clearedNodes, ...instantiated.nodes],
        edges: [...clearedEdges, ...instantiated.edges],
        selectedNodeIds: instantiated.nodes.map((node) => node.id),
        selectedEdgeIds: [],
        pasteCount: nextStep,
        updatedAt: new Date().toISOString(),
        saveStatus: "unsaved",
      };
    }),

  duplicateSelected: () => {
    const state = get();
    if (state.selectedNodeIds.length === 0) {
      return;
    }

    const payload = cloneSelectionForClipboard(
      state.nodes,
      state.edges,
      state.selectedNodeIds,
    );

    pushCurrentHistory(state.nodes, state.edges);
    const instantiated = instantiateClipboard(payload, 1);

    set((prev) => ({
      nodes: [
        ...prev.nodes.map((node) =>
          node.selected ? { ...node, selected: false } : node,
        ),
        ...instantiated.nodes,
      ],
      edges: [
        ...prev.edges.map((edge) =>
          edge.selected ? { ...edge, selected: false } : edge,
        ),
        ...instantiated.edges,
      ],
      selectedNodeIds: instantiated.nodes.map((node) => node.id),
      selectedEdgeIds: [],
      updatedAt: new Date().toISOString(),
      saveStatus: "unsaved",
    }));
  },

  groupSelected: () =>
    set((state) => {
      const selectedSet = new Set(state.selectedNodeIds);
      const members = state.nodes.filter(
        (node) => selectedSet.has(node.id) && !node.parentId,
      );

      if (members.length < 2) {
        return state;
      }

      pushCurrentHistory(state.nodes, state.edges);

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      for (const node of members) {
        const w = node.measured?.width ?? node.width ?? 140;
        const h = node.measured?.height ?? node.height ?? 72;
        minX = Math.min(minX, node.position.x);
        minY = Math.min(minY, node.position.y);
        maxX = Math.max(maxX, node.position.x + w);
        maxY = Math.max(maxY, node.position.y + h);
      }

      const pad = 24;
      const topPad = 36;
      const groupX = Math.round(minX - pad);
      const groupY = Math.round(minY - topPad);

      const groupNode: DiagramNode = {
        ...createDiagramNode(
          "gen-container",
          { x: groupX, y: groupY },
          "Group",
        ),
        width: Math.round(maxX - minX + pad * 2),
        height: Math.round(maxY - minY + topPad + pad),
        selected: true,
        zIndex: 0,
      };

      const memberIds = new Set(members.map((item) => item.id));
      const updatedNodes = state.nodes.map((node) => {
        if (!memberIds.has(node.id)) {
          return node.selected ? { ...node, selected: false } : node;
        }

        return {
          ...node,
          parentId: groupNode.id,
          extent: "parent" as const,
          selected: false,
          position: {
            x: Math.round(node.position.x - groupX),
            y: Math.round(node.position.y - groupY),
          },
        };
      });

      // Parent node must appear before its children in React Flow
      return {
        nodes: [groupNode, ...updatedNodes],
        selectedNodeIds: [groupNode.id],
        selectedEdgeIds: [],
        updatedAt: new Date().toISOString(),
        saveStatus: "unsaved",
      };
    }),

  ungroupSelected: () =>
    set((state) => {
      const selectedSet = new Set(state.selectedNodeIds);
      const groupIds = new Set(
        state.nodes
          .filter(
            (node) =>
              selectedSet.has(node.id) &&
              state.nodes.some((child) => child.parentId === node.id),
          )
          .map((node) => node.id),
      );

      if (groupIds.size === 0) {
        return state;
      }

      pushCurrentHistory(state.nodes, state.edges);

      const groupPositionMap = new Map<string, { x: number; y: number }>();
      for (const node of state.nodes) {
        if (groupIds.has(node.id)) {
          groupPositionMap.set(node.id, node.position);
        }
      }

      const freedIds: string[] = [];
      const nextNodes = state.nodes
        .filter((node) => !groupIds.has(node.id))
        .map((node) => {
          if (!node.parentId || !groupIds.has(node.parentId)) {
            return node;
          }

          const parentPos = groupPositionMap.get(node.parentId) ?? {
            x: 0,
            y: 0,
          };
          freedIds.push(node.id);

          return {
            ...node,
            parentId: undefined,
            extent: undefined,
            selected: true,
            position: {
              x: Math.round(node.position.x + parentPos.x),
              y: Math.round(node.position.y + parentPos.y),
            },
          };
        });

      return {
        nodes: nextNodes,
        selectedNodeIds: freedIds,
        selectedEdgeIds: [],
        updatedAt: new Date().toISOString(),
        saveStatus: "unsaved",
      };
    }),

  alignSelected: (alignment) =>
    set((state) => {
      if (state.selectedNodeIds.length < 2) {
        return state;
      }

      pushCurrentHistory(state.nodes, state.edges);
      return {
        nodes: alignNodes(state.nodes, state.selectedNodeIds, alignment),
        updatedAt: new Date().toISOString(),
        saveStatus: "unsaved",
      };
    }),

  distributeSelected: (axis) =>
    set((state) => {
      if (state.selectedNodeIds.length < 3) {
        return state;
      }

      pushCurrentHistory(state.nodes, state.edges);
      return {
        nodes: distributeNodes(state.nodes, state.selectedNodeIds, axis),
        updatedAt: new Date().toISOString(),
        saveStatus: "unsaved",
      };
    }),

  nudgeSelected: (dx, dy) =>
    set((state) => {
      if (state.selectedNodeIds.length === 0) {
        return state;
      }

      pushCurrentHistory(state.nodes, state.edges);
      const selectedSet = new Set(state.selectedNodeIds);

      return {
        nodes: state.nodes.map((node) =>
          selectedSet.has(node.id)
            ? {
                ...node,
                position: {
                  x: node.position.x + dx,
                  y: node.position.y + dy,
                },
              }
            : node,
        ),
        updatedAt: new Date().toISOString(),
        saveStatus: "unsaved",
      };
    }),
  loadDocument: (document, initialStatus = "saved") => {
    useHistoryStore.getState().clearHistory();
    set({
      documentId: document.id,
      documentName: document.name,
      documentCategory: document.metadata.category,
      createdAt: document.metadata.createdAt,
      updatedAt: document.metadata.updatedAt,
      saveStatus: initialStatus,
      saveError: null,
      nodes: document.nodes,
      edges: hydrateLoadedEdges(document.edges),
      viewport: document.viewport,
      selectedNodeIds: [],
      selectedEdgeIds: [],
    });
  },

  toDiagramDocument: () => {
    const state = get();
    return {
      id: state.documentId,
      name: state.documentName.trim() || "Untitled Diagram",
      version: CURRENT_DIAGRAM_VERSION,
      nodes: state.nodes,
      edges: state.edges,
      viewport: state.viewport,
      metadata: {
        category: state.documentCategory,
        createdAt: state.createdAt,
        updatedAt: state.updatedAt,
      },
    };
  },

  saveDocument: async () => {
    set({ saveStatus: "saving", saveError: null });
    try {
      const doc = get().toDiagramDocument();
      const saved = await savePersistedDiagram(doc);
      useAppStore.getState().syncProjectMetadata(saved);

      set({
        documentName: saved.name,
        updatedAt: saved.updatedAt,
        saveStatus: "saved",
      });
    } catch (err) {
      set({
        saveStatus: "unsaved",
        saveError:
          err instanceof Error ? err.message : "Failed to save diagram.",
      });
    }
  },

  saveDocumentAs: async () => {
    const previousStatus = get().saveStatus;
    set({ saveStatus: "saving", saveError: null });
    try {
      const doc = get().toDiagramDocument();
      const saved = await savePersistedDiagramAs(doc);
      if (!saved) {
        set({ saveStatus: previousStatus });
        return;
      }

      useAppStore.getState().syncProjectMetadata(saved);
      set({
        documentName: saved.name,
        updatedAt: saved.updatedAt,
        saveStatus: "saved",
      });
    } catch (err) {
      set({
        saveStatus: "unsaved",
        saveError:
          err instanceof Error ? err.message : "Failed to save diagram as.",
      });
    }
  },

  writeRecoverySnapshot: async () => {
    const state = get();
    if (state.saveStatus !== "unsaved") {
      return;
    }
    try {
      await saveCrashRecovery(state.toDiagramDocument());
    } catch {
      // Non-blocking background recovery snapshot
    }
  },

  clearSaveError: () => set({ saveError: null }),
}));
