import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { basename, join, resolve } from "node:path";
import { app } from "electron";
import { z } from "zod";

const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,80}$/;

const MainDiagramDocumentSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  version: z.number().int().min(1),
  nodes: z.array(z.record(z.string(), z.unknown())),
  edges: z.array(z.record(z.string(), z.unknown())),
  viewport: z.object({
    x: z.number(),
    y: z.number(),
    zoom: z.number().positive(),
  }),
  metadata: z.object({
    category: z.string().min(1),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
});

export type MainDiagramDocument = z.infer<typeof MainDiagramDocumentSchema>;

const approvedExternalPaths = new Set<string>();

export function getManagedDiagramsDir(): string {
  const dir = join(app.getPath("userData"), "diagrams");
  mkdirSync(dir, { recursive: true });
  return dir;
}

export function assertValidProjectId(id: string): void {
  if (!SAFE_ID_PATTERN.test(id)) {
    throw new Error("Invalid project identifier.");
  }
}

export function sanitizeDiagramFilename(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);

  return `${cleaned || "Untitled-Diagram"}.dgm`;
}

export function resolveManagedDiagramPath(id: string): string {
  assertValidProjectId(id);
  return resolve(getManagedDiagramsDir(), `${id}.dgm`);
}

export function approveExternalFilePath(filePath: string): string {
  const normalized = resolve(filePath);
  approvedExternalPaths.add(normalized);
  return normalized;
}

export function isManagedPath(filePath: string): boolean {
  const managedDir = resolve(getManagedDiagramsDir()).toLowerCase();
  const target = resolve(filePath).toLowerCase();
  return target.startsWith(`${managedDir}\\`) || target.startsWith(`${managedDir}/`);
}

export function isApprovedFilePath(filePath: string): boolean {
  const normalized = resolve(filePath);
  return isManagedPath(normalized) || approvedExternalPaths.has(normalized);
}

export function validateDiagramDocumentPayload(
  raw: unknown,
  fallbackName = "Untitled Diagram",
): MainDiagramDocument {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error("Diagram file must contain a JSON object.");
  }

  const record = raw as Record<string, unknown>;
  const now = new Date().toISOString();

  const normalized: Record<string, unknown> = {
    id:
      typeof record["id"] === "string" && SAFE_ID_PATTERN.test(record["id"])
        ? record["id"]
        : `diag_${Date.now().toString(36)}`,
    name:
      typeof record["name"] === "string" && record["name"].trim()
        ? record["name"].trim()
        : fallbackName,
    version: typeof record["version"] === "number" ? record["version"] : 1,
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

  const parsed = MainDiagramDocumentSchema.safeParse(normalized);
  if (!parsed.success) {
    throw new Error("Invalid .dgm diagram document structure.");
  }

  return parsed.data;
}

export function writeDiagramFileAtomic(
  targetPath: string,
  document: MainDiagramDocument,
): void {
  const resolvedPath = resolve(targetPath);
  if (!isApprovedFilePath(resolvedPath)) {
    throw new Error("Access denied: unapproved filesystem target.");
  }

  const tempPath = `${resolvedPath}.tmp`;
  writeFileSync(tempPath, JSON.stringify(document, null, 2), "utf8");
  renameSync(tempPath, resolvedPath);
}

export function readDiagramFile(targetPath: string): MainDiagramDocument {
  const resolvedPath = resolve(targetPath);
  if (!isApprovedFilePath(resolvedPath)) {
    throw new Error("Access denied: unapproved filesystem path.");
  }

  if (!existsSync(resolvedPath)) {
    throw new Error("Diagram file not found on disk.");
  }

  const rawText = readFileSync(resolvedPath, "utf8");
  const parsedJson: unknown = JSON.parse(rawText);
  const fallbackName = basename(resolvedPath).replace(/\.(dgm|json)$/i, "");
  return validateDiagramDocumentPayload(parsedJson, fallbackName);
}

export function deleteManagedDiagramFile(targetPath: string): void {
  const resolvedPath = resolve(targetPath);
  if (isManagedPath(resolvedPath) && existsSync(resolvedPath)) {
    unlinkSync(resolvedPath);
  }
}