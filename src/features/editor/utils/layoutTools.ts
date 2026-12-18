import type { DiagramEdge, DiagramNode } from "@/types/diagram";

export type NodeAlignment =
  | "left"
  | "center"
  | "right"
  | "top"
  | "middle"
  | "bottom";

export type DistributionAxis = "horizontal" | "vertical";

export interface ClipboardPayload {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

function getNodeSize(node: DiagramNode): { width: number; height: number } {
  return {
    width: node.measured?.width ?? node.width ?? 140,
    height: node.measured?.height ?? node.height ?? 72,
  };
}

export function alignNodes(
  nodes: DiagramNode[],
  selectedNodeIds: string[],
  alignment: NodeAlignment,
): DiagramNode[] {
  const selectedSet = new Set(selectedNodeIds);
  const targets = nodes.filter(
    (node) => selectedSet.has(node.id) && !node.parentId,
  );

  if (targets.length < 2) {
    return nodes;
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const node of targets) {
    const { width, height } = getNodeSize(node);
    minX = Math.min(minX, node.position.x);
    maxX = Math.max(maxX, node.position.x + width);
    minY = Math.min(minY, node.position.y);
    maxY = Math.max(maxY, node.position.y + height);
  }

  const centerX = (minX + maxX) / 2;
  const middleY = (minY + maxY) / 2;

  return nodes.map((node) => {
    if (!selectedSet.has(node.id) || node.parentId) {
      return node;
    }

    const { width, height } = getNodeSize(node);
    let nextX = node.position.x;
    let nextY = node.position.y;

    switch (alignment) {
      case "left":
        nextX = minX;
        break;
      case "center":
        nextX = centerX - width / 2;
        break;
      case "right":
        nextX = maxX - width;
        break;
      case "top":
        nextY = minY;
        break;
      case "middle":
        nextY = middleY - height / 2;
        break;
      case "bottom":
        nextY = maxY - height;
        break;
    }

    return {
      ...node,
      position: {
        x: Math.round(nextX),
        y: Math.round(nextY),
      },
    };
  });
}

export function distributeNodes(
  nodes: DiagramNode[],
  selectedNodeIds: string[],
  axis: DistributionAxis,
): DiagramNode[] {
  const selectedSet = new Set(selectedNodeIds);
  const targets = nodes.filter(
    (node) => selectedSet.has(node.id) && !node.parentId,
  );

  if (targets.length < 3) {
    return nodes;
  }

  const sorted = [...targets].sort((a, b) =>
    axis === "horizontal"
      ? a.position.x - b.position.x
      : a.position.y - b.position.y,
  );

  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (!first || !last) {
    return nodes;
  }

  const positionOverrides = new Map<string, { x: number; y: number }>();

  if (axis === "horizontal") {
    const startX = first.position.x;
    const endRight = last.position.x + getNodeSize(last).width;
    const totalNodesWidth = sorted.reduce(
      (sum, item) => sum + getNodeSize(item).width,
      0,
    );
    const gap = (endRight - startX - totalNodesWidth) / (sorted.length - 1);

    let cursorX = startX;
    for (const item of sorted) {
      positionOverrides.set(item.id, {
        x: Math.round(cursorX),
        y: item.position.y,
      });
      cursorX += getNodeSize(item).width + gap;
    }
  } else {
    const startY = first.position.y;
    const endBottom = last.position.y + getNodeSize(last).height;
    const totalNodesHeight = sorted.reduce(
      (sum, item) => sum + getNodeSize(item).height,
      0,
    );
    const gap = (endBottom - startY - totalNodesHeight) / (sorted.length - 1);

    let cursorY = startY;
    for (const item of sorted) {
      positionOverrides.set(item.id, {
        x: item.position.x,
        y: Math.round(cursorY),
      });
      cursorY += getNodeSize(item).height + gap;
    }
  }

  return nodes.map((node) => {
    const nextPos = positionOverrides.get(node.id);
    return nextPos ? { ...node, position: nextPos } : node;
  });
}

export function cloneSelectionForClipboard(
  nodes: DiagramNode[],
  edges: DiagramEdge[],
  selectedNodeIds: string[],
): ClipboardPayload {
  const selectedSet = new Set(selectedNodeIds);

  // Also include child nodes if their group container is selected
  for (const node of nodes) {
    if (node.parentId && selectedSet.has(node.parentId)) {
      selectedSet.add(node.id);
    }
  }

  const copiedNodes = nodes
    .filter((node) => selectedSet.has(node.id))
    .map((node) => ({
      ...node,
      position: { ...node.position },
      data: { ...node.data },
    }));

  const copiedEdges = edges
    .filter(
      (edge) => selectedSet.has(edge.source) && selectedSet.has(edge.target),
    )
    .map((edge) => ({
      ...edge,
      data: edge.data ? { ...edge.data } : undefined,
      style: edge.style ? { ...edge.style } : undefined,
    }));

  return { nodes: copiedNodes, edges: copiedEdges };
}

export function instantiateClipboard(
  clipboard: ClipboardPayload,
  pasteStep: number,
): ClipboardPayload {
  const idMap = new Map<string, string>();
  const offset = 24 * pasteStep;

  for (const node of clipboard.nodes) {
    const newId = `node_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    idMap.set(node.id, newId);
  }

  const pastedNodes: DiagramNode[] = clipboard.nodes.map((node) => {
    const nextId = idMap.get(node.id) ?? node.id;
    const mappedParent = node.parentId ? idMap.get(node.parentId) : undefined;

    return {
      ...node,
      id: nextId,
      parentId: mappedParent,
      extent: mappedParent ? node.extent : undefined,
      selected: true,
      position: mappedParent
        ? { ...node.position }
        : {
            x: node.position.x + offset,
            y: node.position.y + offset,
          },
      data: { ...node.data },
    };
  });

  const pastedEdges: DiagramEdge[] = clipboard.edges.map((edge) => ({
    ...edge,
    id: `edge_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    source: idMap.get(edge.source) ?? edge.source,
    target: idMap.get(edge.target) ?? edge.target,
    selected: false,
    data: edge.data ? { ...edge.data } : undefined,
    style: edge.style ? { ...edge.style } : undefined,
  }));

  return { nodes: pastedNodes, edges: pastedEdges };
}
