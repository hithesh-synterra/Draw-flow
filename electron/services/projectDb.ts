import { join } from "node:path";
import { DatabaseSync, type SQLOutputValue } from "node:sqlite";
import { app } from "electron";

export interface PersistedProjectRecord {
  id: string;
  name: string;
  category: string;
  filePath: string;
  nodeCount: number;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecoverySnapshotRecord {
  documentId: string;
  name: string;
  documentJson: string;
  updatedAt: string;
}

let dbInstance: DatabaseSync | null = null;

function asString(value: SQLOutputValue | undefined, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: SQLOutputValue | undefined, fallback = 0): number {
  return typeof value === "number" ? value : fallback;
}

function mapProjectRow(
  row: Record<string, SQLOutputValue>,
): PersistedProjectRecord {
  return {
    id: asString(row["id"]),
    name: asString(row["name"], "Untitled Diagram"),
    category: asString(row["category"], "freeform"),
    filePath: asString(row["file_path"]),
    nodeCount: asNumber(row["node_count"], 0),
    isFavorite: asNumber(row["is_favorite"], 0) === 1,
    createdAt: asString(row["created_at"]),
    updatedAt: asString(row["updated_at"]),
  };
}

function mapRecoveryRow(
  row: Record<string, SQLOutputValue>,
): RecoverySnapshotRecord {
  return {
    documentId: asString(row["document_id"]),
    name: asString(row["name"], "Untitled Diagram"),
    documentJson: asString(row["document_json"]),
    updatedAt: asString(row["updated_at"]),
  };
}

export function getProjectDb(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = join(app.getPath("userData"), "diagram-studio.db");
  const db = new DatabaseSync(dbPath);

  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      file_path TEXT NOT NULL,
      node_count INTEGER NOT NULL DEFAULT 0,
      is_favorite INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS recovery_snapshots (
      document_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      document_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  dbInstance = db;
  return db;
}

export function listProjects(): PersistedProjectRecord[] {
  const db = getProjectDb();
  const rows = db
    .prepare("SELECT * FROM projects ORDER BY updated_at DESC")
    .all();
  return rows.map(mapProjectRow);
}

export function getProjectById(id: string): PersistedProjectRecord | null {
  const db = getProjectDb();
  const row = db.prepare("SELECT * FROM projects WHERE id = ?").get(id);
  return row ? mapProjectRow(row) : null;
}

export function upsertProject(
  record: PersistedProjectRecord,
): PersistedProjectRecord {
  const db = getProjectDb();
  db.prepare(
    `
    INSERT INTO projects (
      id, name, category, file_path, node_count, is_favorite, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      category = excluded.category,
      file_path = excluded.file_path,
      node_count = excluded.node_count,
      is_favorite = excluded.is_favorite,
      updated_at = excluded.updated_at
  `,
  ).run(
    record.id,
    record.name,
    record.category,
    record.filePath,
    record.nodeCount,
    record.isFavorite ? 1 : 0,
    record.createdAt,
    record.updatedAt,
  );

  return record;
}

export function renameProjectInDb(
  id: string,
  name: string,
  updatedAt: string,
): PersistedProjectRecord | null {
  const db = getProjectDb();
  db.prepare("UPDATE projects SET name = ?, updated_at = ? WHERE id = ?").run(
    name,
    updatedAt,
    id,
  );
  return getProjectById(id);
}

export function toggleProjectFavoriteInDb(
  id: string,
): PersistedProjectRecord | null {
  const db = getProjectDb();
  const current = getProjectById(id);
  if (!current) {
    return null;
  }

  const nextValue = current.isFavorite ? 0 : 1;
  db.prepare("UPDATE projects SET is_favorite = ? WHERE id = ?").run(
    nextValue,
    id,
  );
  return getProjectById(id);
}

export function deleteProjectFromDb(id: string): void {
  const db = getProjectDb();
  db.prepare("DELETE FROM projects WHERE id = ?").run(id);
  db.prepare("DELETE FROM recovery_snapshots WHERE document_id = ?").run(id);
}

export function saveRecoverySnapshot(snapshot: RecoverySnapshotRecord): void {
  const db = getProjectDb();
  db.prepare(
    `
    INSERT INTO recovery_snapshots (document_id, name, document_json, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(document_id) DO UPDATE SET
      name = excluded.name,
      document_json = excluded.document_json,
      updated_at = excluded.updated_at
  `,
  ).run(
    snapshot.documentId,
    snapshot.name,
    snapshot.documentJson,
    snapshot.updatedAt,
  );
}

export function listRecoverySnapshots(): RecoverySnapshotRecord[] {
  const db = getProjectDb();
  const rows = db
    .prepare("SELECT * FROM recovery_snapshots ORDER BY updated_at DESC")
    .all();
  return rows.map(mapRecoveryRow);
}

export function clearRecoverySnapshot(documentId: string): void {
  const db = getProjectDb();
  db.prepare("DELETE FROM recovery_snapshots WHERE document_id = ?").run(
    documentId,
  );
}

export function closeProjectDb(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}