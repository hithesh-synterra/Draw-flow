import { describe, expect, it } from "vitest";
import {
  alignNodes,
  cloneSelectionForClipboard,
  distributeNodes,
  instantiateClipboard,
} from "@/features/editor/utils/layoutTools";
import { createDiagramNode } from "@/features/shapes/shapeCatalog";
import type { DiagramEdge } from "@/types/diagram";

describe("layoutTools", () => {
  it("aligns selected top-level nodes along left, center, and bottom edges", () => {
    const a = {
      ...createDiagramNode("rectangle", { x: 100, y: 50 }, "A"),
      width: 100,
      height: 40,
    };
    const b = {
      ...createDiagramNode("rectangle", { x: 260, y: 150 }, "B"),
      width: 60,
      height: 80,
    };

    const leftAligned = alignNodes([a, b], [a.id, b.id], "left");
    expect(leftAligned[0]?.position.x).toBe(100);
    expect(leftAligned[1]?.position.x).toBe(100);

    // Selection X bounds: minX=100, maxX=320 => centerX=210
    const centerAligned = alignNodes([a, b], [a.id, b.id], "center");
    expect(centerAligned[0]?.position.x).toBe(160);
    expect(centerAligned[1]?.position.x).toBe(180);

    // Selection Y bounds: minY=50, maxY=230
    const bottomAligned = alignNodes([a, b], [a.id, b.id], "bottom");
    expect(bottomAligned[0]?.position.y).toBe(190);
    expect(bottomAligned[1]?.position.y).toBe(150);
  });

  it("distributes three or more nodes with equal horizontal spacing", () => {
    const a = {
      ...createDiagramNode("rectangle", { x: 0, y: 100 }, "A"),
      width: 100,
      height: 50,
    };
    const b = {
      ...createDiagramNode("rectangle", { x: 120, y: 100 }, "B"),
      width: 100,
      height: 50,
    };
    const c = {
      ...createDiagramNode("rectangle", { x: 400, y: 100 }, "C"),
      width: 100,
      height: 50,
    };

    // Total span 0..500, total width 300 => gap 100 => positions 0, 200, 400
    const distributed = distributeNodes([a, b, c], [a.id, b.id, c.id], "horizontal");
    expect(distributed.map((n) => n.position.x)).toEqual([0, 200, 400]);
  });

  it("clones selected nodes + internal edges and remaps group parentIds on paste", () => {
    const group = createDiagramNode("gen-container", { x: 40, y: 40 }, "Group");
    const child = {
      ...createDiagramNode("rectangle", { x: 20, y: 30 }, "Child"),
      parentId: group.id,
      extent: "parent" as const,
    };
    const outside = createDiagramNode("circle", { x: 500, y: 500 }, "Outside");

    const internalEdge: DiagramEdge = {
      id: "e_internal",
      source: group.id,
      target: child.id,
      type: "smoothstep",
    };
    const danglingEdge: DiagramEdge = {
      id: "e_outside",
      source: child.id,
      target: outside.id,
      type: "smoothstep",
    };

    const clipboard = cloneSelectionForClipboard(
      [group, child, outside],
      [internalEdge, danglingEdge],
      [group.id],
    );

    expect(clipboard.nodes).toHaveLength(2);
    expect(clipboard.edges).toHaveLength(1);

    const pasted = instantiateClipboard(clipboard, 2);
    expect(pasted.nodes).toHaveLength(2);
    expect(pasted.edges).toHaveLength(1);

    const pastedGroup = pasted.nodes[0]!;
    const pastedChild = pasted.nodes[1]!;

    expect(pastedGroup.id).not.toBe(group.id);
    expect(pastedChild.id).not.toBe(child.id);
    expect(pastedGroup.position).toEqual({ x: 88, y: 88 });
    expect(pastedChild.parentId).toBe(pastedGroup.id);
    expect(pastedChild.position).toEqual({ x: 20, y: 30 });
    expect(pasted.edges[0]?.source).toBe(pastedGroup.id);
    expect(pasted.edges[0]?.target).toBe(pastedChild.id);
  });
});
