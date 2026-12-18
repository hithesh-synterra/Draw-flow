import { create } from "zustand";
import type { DiagramEdge, DiagramNode } from "@/types/diagram";

export interface HistorySnapshot {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

interface HistoryState {
  past: HistorySnapshot[];
  future: HistorySnapshot[];
  maxDepth: number;

  pushSnapshot: (snapshot: HistorySnapshot) => void;
  stepUndo: (current: HistorySnapshot) => HistorySnapshot | null;
  stepRedo: (current: HistorySnapshot) => HistorySnapshot | null;
  clearHistory: () => void;
}

function cloneSnapshot(snapshot: HistorySnapshot): HistorySnapshot {
  return {
    nodes: snapshot.nodes.map((node) => ({
      ...node,
      position: { ...node.position },
      data: { ...node.data },
    })),
    edges: snapshot.edges.map((edge) => ({
      ...edge,
      data: edge.data ? { ...edge.data } : undefined,
      style: edge.style ? { ...edge.style } : undefined,
    })),
  };
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  past: [],
  future: [],
  maxDepth: 50,

  pushSnapshot: (snapshot) =>
    set((state) => {
      const cloned = cloneSnapshot(snapshot);
      const nextPast = [...state.past, cloned];
      if (nextPast.length > state.maxDepth) {
        nextPast.shift();
      }
      return {
        past: nextPast,
        future: [],
      };
    }),

  stepUndo: (current) => {
    const { past, future } = get();
    if (past.length === 0) {
      return null;
    }

    const previous = past[past.length - 1];
    if (!previous) {
      return null;
    }

    set({
      past: past.slice(0, -1),
      future: [cloneSnapshot(current), ...future],
    });

    return cloneSnapshot(previous);
  },

  stepRedo: (current) => {
    const { past, future } = get();
    if (future.length === 0) {
      return null;
    }

    const next = future[0];
    if (!next) {
      return null;
    }

    set({
      past: [...past, cloneSnapshot(current)],
      future: future.slice(1),
    });

    return cloneSnapshot(next);
  },

  clearHistory: () => set({ past: [], future: [] }),
}));