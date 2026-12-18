import { describe, expect, it } from "vitest";
import {
  CURRENT_DIAGRAM_VERSION,
  parseAndMigrateDiagramDocument,
} from "@/features/projects/diagramSchema";
import { createDiagramNode } from "@/features/shapes/shapeCatalog";

describe("parseAndMigrateDiagramDocument", () => {
  it("parses a valid version 1 diagram document", () => {
    const node = createDiagramNode("rectangle", { x: 100, y: 120 }, "API");
    const raw = {
      id: "diag_001",
      name: "System Design",
      version: 1,
      nodes: [node],
      edges: [
        {
          id: "edge_01",
          source: node.id,
          target: node.id,
          type: "smoothstep",
        },
      ],
      viewport: { x: 10, y: 20, zoom: 1.25 },
      metadata: {
        category: "architecture",
        createdAt: "2026-12-18T00:00:00.000Z",
        updatedAt: "2026-12-18T00:00:00.000Z",
      },
    };

    const parsed = parseAndMigrateDiagramDocument(raw);
    expect(parsed.id).toBe("diag_001");
    expect(parsed.name).toBe("System Design");
    expect(parsed.version).toBe(CURRENT_DIAGRAM_VERSION);
    expect(parsed.nodes).toHaveLength(1);
    expect(parsed.edges).toHaveLength(1);
    expect(parsed.viewport.zoom).toBe(1.25);
  });

  it("normalizes partial/legacy JSON missing version, viewport, and metadata", () => {
    const parsed = parseAndMigrateDiagramDocument({
      name: "Legacy Export",
      nodes: [],
      edges: [],
    });

    expect(parsed.version).toBe(CURRENT_DIAGRAM_VERSION);
    expect(parsed.name).toBe("Legacy Export");
    expect(parsed.viewport).toEqual({ x: 0, y: 0, zoom: 1 });
    expect(parsed.metadata.category).toBe("freeform");
  });

  it("rejects non-object payloads", () => {
    expect(() => parseAndMigrateDiagramDocument([])).toThrow(
      "Invalid diagram document",
    );
    expect(() => parseAndMigrateDiagramDocument("bad")).toThrow(
      "Invalid diagram document",
    );
  });

  it("rejects unsupported future schema versions", () => {
    expect(() =>
      parseAndMigrateDiagramDocument({
        id: "diag_future",
        name: "Future File",
        version: 99,
        nodes: [],
        edges: [],
        viewport: { x: 0, y: 0, zoom: 1 },
        metadata: {
          category: "freeform",
          createdAt: "2026-12-18T00:00:00.000Z",
          updatedAt: "2026-12-18T00:00:00.000Z",
        },
      }),
    ).toThrow("newer than supported version");
  });

  it("rejects corrupted node payloads", () => {
    expect(() =>
      parseAndMigrateDiagramDocument({
        id: "diag_bad",
        name: "Corrupt",
        version: 1,
        nodes: [{ id: "n1", type: "shape", position: { x: "bad", y: 0 } }],
        edges: [],
      }),
    ).toThrow("Invalid diagram file");
  });
});
