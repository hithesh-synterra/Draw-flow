import { beforeEach, describe, expect, it } from "vitest";
import { createDiagramNode } from "@/features/shapes/shapeCatalog";
import { useHistoryStore } from "@/stores/useHistoryStore";

describe("useHistoryStore", () => {
  beforeEach(() => {
    useHistoryStore.getState().clearHistory();
  });

  it("supports undo and redo with isolated cloned snapshots", () => {
    const nodeA = createDiagramNode("rectangle", { x: 0, y: 0 }, "A");
    const nodeB = createDiagramNode("circle", { x: 100, y: 100 }, "B");

    useHistoryStore.getState().pushSnapshot({ nodes: [nodeA], edges: [] });

    const undone = useHistoryStore
      .getState()
      .stepUndo({ nodes: [nodeA, nodeB], edges: [] });

    expect(undone?.nodes).toHaveLength(1);
    expect(undone?.nodes[0]?.id).toBe(nodeA.id);
    expect(useHistoryStore.getState().past).toHaveLength(0);
    expect(useHistoryStore.getState().future).toHaveLength(1);

    const redone = useHistoryStore
      .getState()
      .stepRedo({ nodes: [nodeA], edges: [] });

    expect(redone?.nodes).toHaveLength(2);
    expect(redone?.nodes[1]?.id).toBe(nodeB.id);
  });

  it("clears redo future when a new snapshot is pushed after undo", () => {
    const nodeA = createDiagramNode("rectangle", { x: 0, y: 0 }, "A");
    const nodeB = createDiagramNode("circle", { x: 50, y: 50 }, "B");

    useHistoryStore.getState().pushSnapshot({ nodes: [], edges: [] });
    useHistoryStore.getState().stepUndo({ nodes: [nodeA], edges: [] });
    expect(useHistoryStore.getState().future).toHaveLength(1);

    useHistoryStore.getState().pushSnapshot({ nodes: [nodeB], edges: [] });
    expect(useHistoryStore.getState().future).toHaveLength(0);
    expect(useHistoryStore.getState().past).toHaveLength(1);
  });

  it("caps past history at maxDepth", () => {
    const maxDepth = useHistoryStore.getState().maxDepth;
    for (let i = 0; i < maxDepth + 10; i++) {
      const node = createDiagramNode("rectangle", { x: i, y: 0 }, `N${i}`);
      useHistoryStore.getState().pushSnapshot({ nodes: [node], edges: [] });
    }

    expect(useHistoryStore.getState().past).toHaveLength(maxDepth);
  });
});
