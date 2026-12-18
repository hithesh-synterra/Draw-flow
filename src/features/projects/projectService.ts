import {
  CURRENT_DIAGRAM_VERSION,
  parseAndMigrateDiagramDocument,
} from "@/features/projects/diagramSchema";
import { createDiagramNode } from "@/features/shapes/shapeCatalog";
import type { DiagramDocument, DiagramEdge, DiagramNode } from "@/types/diagram";
import type { DiagramCategory, DiagramProject } from "@/types/project";
import type {
  PersistedProject,
  RecoverySnapshot,
  SerializedDiagramDocument,
} from "../../../electron/ipc/channels";

const VALID_CATEGORIES = new Set<DiagramCategory>([
  "flowchart",
  "uml",
  "erd",
  "architecture",
  "network",
  "mindmap",
  "wireframe",
  "freeform",
]);

export function normalizeCategory(value: string): DiagramCategory {
  return VALID_CATEGORIES.has(value as DiagramCategory)
    ? (value as DiagramCategory)
    : "freeform";
}

export function mapPersistedToProject(record: PersistedProject): DiagramProject {
  return {
    id: record.id,
    name: record.name,
    category: normalizeCategory(record.category),
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    nodeCount: record.nodeCount,
    isFavorite: record.isFavorite,
    isShared: false,
  };
}

export function toSerializedDocument(
  doc: DiagramDocument,
): SerializedDiagramDocument {
  return {
    id: doc.id,
    name: doc.name,
    version: doc.version,
    nodes: doc.nodes.map((node) => ({ ...node })),
    edges: doc.edges.map((edge) => ({ ...edge })),
    viewport: { ...doc.viewport },
    metadata: { ...doc.metadata },
  };
}

function createStarterEdge(
  source: string,
  target: string,
  label?: string,
): DiagramEdge {
  return {
    id: `edge_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    source,
    target,
    type: "smoothstep",
    label,
    data: {
      strokeColor: "#52525b",
      strokeWidth: 1.5,
      lineStyle: "solid",
      arrowType: "end",
      connectorType: "smoothstep",
    },
  };
}

export function createStarterDocument(
  id: string,
  name: string,
  category: DiagramCategory,
  withStarterNodes = false,
): DiagramDocument {
  const now = new Date().toISOString();
  let nodes: DiagramNode[] = [];
  let edges: DiagramEdge[] = [];

  if (withStarterNodes) {
    if (category === "flowchart") {
      const start = createDiagramNode("fc-start-end", { x: 220, y: 80 }, "Start");
      const process = createDiagramNode(
        "fc-process",
        { x: 214, y: 200 },
        "Process Step",
      );
      const decision = createDiagramNode(
        "fc-decision",
        { x: 226, y: 330 },
        "Condition?",
      );
      nodes = [start, process, decision];
      edges = [
        createStarterEdge(start.id, process.id),
        createStarterEdge(process.id, decision.id),
      ];
    } else if (category === "erd") {
      const users = createDiagramNode("db-table", { x: 140, y: 140 }, "users");
      const diagrams = createDiagramNode(
        "db-table",
        { x: 420, y: 140 },
        "diagrams",
      );
      nodes = [users, diagrams];
      edges = [createStarterEdge(users.id, diagrams.id, "1 : N")];
    } else if (category === "architecture") {
      const client = createDiagramNode(
        "rounded-rectangle",
        { x: 120, y: 140 },
        "Desktop Client",
      );
      const service = createDiagramNode(
        "net-server",
        { x: 380, y: 136 },
        "Core Service",
      );
      const db = createDiagramNode("fc-database", { x: 630, y: 128 }, "SQLite");
      nodes = [client, service, db];
      edges = [
        createStarterEdge(client.id, service.id),
        createStarterEdge(service.id, db.id),
      ];
    } else if (category === "uml") {
      const cls = createDiagramNode("uml-class", { x: 160, y: 140 }, "Diagram");
      const iface = createDiagramNode(
        "uml-interface",
        { x: 440, y: 148 },
        "Serializable",
      );
      nodes = [cls, iface];
      edges = [createStarterEdge(cls.id, iface.id, "implements")];
    } else if (category === "mindmap") {
      const root = createDiagramNode(
        "rounded-rectangle",
        { x: 320, y: 160 },
        "Central Idea",
      );
      const branchA = createDiagramNode("custom-badge", { x: 100, y: 110 }, "Topic A");
      const branchB = createDiagramNode("custom-badge", { x: 560, y: 110 }, "Topic B");
      nodes = [root, branchA, branchB];
      edges = [
        createStarterEdge(root.id, branchA.id),
        createStarterEdge(root.id, branchB.id),
      ];
    }
  }

  return {
    id,
    name,
    version: CURRENT_DIAGRAM_VERSION,
    nodes,
    edges,
    viewport: { x: 0, y: 0, zoom: 1 },
    metadata: {
      category,
      createdAt: now,
      updatedAt: now,
    },
  };
}

function getBridge() {
  if (!window.diagramStudio?.projects) {
    throw new Error("Electron project persistence API is unavailable.");
  }
  return window.diagramStudio.projects;
}

export async function listPersistedProjects(): Promise<DiagramProject[]> {
  const rows = await getBridge().list();
  return rows.map(mapPersistedToProject);
}

export async function createPersistedDiagram(
  doc: DiagramDocument,
): Promise<DiagramProject> {
  const saved = await getBridge().create(toSerializedDocument(doc));
  return mapPersistedToProject(saved);
}

export async function openPersistedDiagram(
  projectId: string,
): Promise<{ project: DiagramProject; document: DiagramDocument }> {
  const result = await getBridge().open(projectId);
  return {
    project: mapPersistedToProject(result.project),
    document: parseAndMigrateDiagramDocument(result.document),
  };
}

export async function openDiagramFromDiskDialog(): Promise<{
  project: DiagramProject;
  document: DiagramDocument;
} | null> {
  const result = await getBridge().openFromDialog();
  if (!result) {
    return null;
  }
  return {
    project: mapPersistedToProject(result.project),
    document: parseAndMigrateDiagramDocument(result.document),
  };
}

export async function savePersistedDiagram(
  doc: DiagramDocument,
): Promise<DiagramProject> {
  const saved = await getBridge().save(toSerializedDocument(doc));
  return mapPersistedToProject(saved);
}

export async function savePersistedDiagramAs(
  doc: DiagramDocument,
): Promise<DiagramProject | null> {
  const saved = await getBridge().saveAs(toSerializedDocument(doc));
  return saved ? mapPersistedToProject(saved) : null;
}

export async function renamePersistedDiagram(
  projectId: string,
  name: string,
): Promise<DiagramProject | null> {
  const updated = await getBridge().rename(projectId, name);
  return updated ? mapPersistedToProject(updated) : null;
}

export async function togglePersistedFavorite(
  projectId: string,
): Promise<DiagramProject | null> {
  const updated = await getBridge().toggleFavorite(projectId);
  return updated ? mapPersistedToProject(updated) : null;
}

export async function deletePersistedDiagram(projectId: string): Promise<void> {
  await getBridge().delete(projectId);
}

export async function saveCrashRecovery(doc: DiagramDocument): Promise<void> {
  await getBridge().saveRecovery(
    doc.id,
    doc.name,
    JSON.stringify(toSerializedDocument(doc)),
  );
}

export async function listCrashRecovery(): Promise<RecoverySnapshot[]> {
  return getBridge().listRecovery();
}

export async function clearCrashRecovery(documentId: string): Promise<void> {
  await getBridge().clearRecovery(documentId);
}