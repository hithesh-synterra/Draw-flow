import { z } from "zod";
import type { DiagramDocument } from "@/types/diagram";

export const CURRENT_DIAGRAM_VERSION = 1;

export const ShapeKindSchema = z.enum([
  "rectangle",
  "rounded-rectangle",
  "circle",
  "ellipse",
  "diamond",
  "triangle",
  "hexagon",
  "parallelogram",
  "text",
  "sticky-note",
  "image",
  "fc-start-end",
  "fc-process",
  "fc-decision",
  "fc-io",
  "fc-document",
  "fc-database",
  "fc-subprocess",
  "uml-class",
  "uml-interface",
  "uml-actor",
  "db-table",
  "net-server",
  "net-cloud",
  "net-router",
  "gen-container",
  "gen-callout",
  "custom-badge",
]);

export const DiagramCategorySchema = z.enum([
  "flowchart",
  "uml",
  "erd",
  "architecture",
  "network",
  "mindmap",
  "wireframe",
  "freeform",
]);

export const DiagramNodeDataSchema = z.object({
  label: z.string(),
  shape: ShapeKindSchema,
  fillColor: z.string(),
  borderColor: z.string(),
  borderWidth: z.number().min(0),
  borderRadius: z.number().min(0),
  opacity: z.number().min(0).max(1),
  shadow: z.boolean(),
  rotation: z.number(),
  fontFamily: z.string(),
  fontSize: z.number().min(6),
  fontWeight: z.enum(["normal", "medium", "semibold", "bold"]),
  textColor: z.string(),
  textAlign: z.enum(["left", "center", "right"]),
});

export const DiagramNodeSchema = z.object({
  id: z.string().min(1),
  type: z.literal("shape"),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  width: z.number().min(20).optional(),
  height: z.number().min(20).optional(),
  parentId: z.string().min(1).optional(),
  extent: z.literal("parent").optional(),
  zIndex: z.number().optional(),
  data: DiagramNodeDataSchema,
});

export const ConnectorTypeSchema = z.enum([
  "smoothstep",
  "default",
  "straight",
  "step",
]);

export const DiagramEdgeDataSchema = z.object({
  strokeColor: z.string(),
  strokeWidth: z.number().min(0.5),
  lineStyle: z.enum(["solid", "dashed", "dotted"]),
  arrowType: z.enum(["none", "end", "both"]),
  connectorType: ConnectorTypeSchema,
  animated: z.boolean().optional(),
  waypoint: z
    .object({
      x: z.number(),
      y: z.number(),
    })
    .optional(),
});

export const DiagramEdgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  sourceHandle: z.string().nullable().optional(),
  targetHandle: z.string().nullable().optional(),
  type: ConnectorTypeSchema.optional(),
  label: z.string().optional(),
  data: DiagramEdgeDataSchema.optional(),
});

export const ViewportSchema = z.object({
  x: z.number(),
  y: z.number(),
  zoom: z.number().positive(),
});

export const DiagramDocumentSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  version: z.number().int().min(1),
  nodes: z.array(DiagramNodeSchema),
  edges: z.array(DiagramEdgeSchema),
  viewport: ViewportSchema,
  metadata: z.object({
    category: DiagramCategorySchema,
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
});

export function parseAndMigrateDiagramDocument(
  raw: unknown,
): DiagramDocument {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error("Invalid diagram document: expected a JSON object.");
  }

  const record = raw as Record<string, unknown>;
  const now = new Date().toISOString();

  // Normalize legacy/minimal JSON documents to version 1 before strict validation
  const normalized: Record<string, unknown> = {
    id:
      typeof record["id"] === "string" && record["id"].trim()
        ? record["id"]
        : `diag_${Date.now().toString(36)}`,
    name:
      typeof record["name"] === "string" && record["name"].trim()
        ? record["name"].trim()
        : "Untitled Diagram",
    version:
      typeof record["version"] === "number"
        ? record["version"]
        : CURRENT_DIAGRAM_VERSION,
    nodes: Array.isArray(record["nodes"]) ? record["nodes"] : [],
    edges: Array.isArray(record["edges"]) ? record["edges"] : [],
    viewport:
      typeof record["viewport"] === "object" && record["viewport"] !== null
        ? record["viewport"]
        : { x: 0, y: 0, zoom: 1 },
    metadata:
      typeof record["metadata"] === "object" && record["metadata"] !== null
        ? {
            category: "freeform",
            createdAt: now,
            updatedAt: now,
            ...(record["metadata"] as Record<string, unknown>),
          }
        : {
            category: "freeform",
            createdAt: now,
            updatedAt: now,
          },
  };

  const result = DiagramDocumentSchema.safeParse(normalized);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw new Error(
      `Invalid diagram file (${firstIssue?.path.join(".") || "document"}): ${
        firstIssue?.message ?? "validation failed"
      }`,
    );
  }

  if (result.data.version > CURRENT_DIAGRAM_VERSION) {
    throw new Error(
      `Diagram version ${result.data.version} is newer than supported version ${CURRENT_DIAGRAM_VERSION}.`,
    );
  }

  return {
    ...result.data,
    version: CURRENT_DIAGRAM_VERSION,
  } as DiagramDocument;
}