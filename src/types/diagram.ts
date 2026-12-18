import type { Edge, Node, Viewport } from "@xyflow/react";
import type { DiagramCategory } from "@/types/project";

export type ShapeCategoryId =
  | "basic"
  | "flowchart"
  | "uml"
  | "database"
  | "network"
  | "general"
  | "custom";

export type ShapeKind =
  | "rectangle"
  | "rounded-rectangle"
  | "circle"
  | "ellipse"
  | "diamond"
  | "triangle"
  | "hexagon"
  | "parallelogram"
  | "text"
  | "sticky-note"
  | "image"
  | "fc-start-end"
  | "fc-process"
  | "fc-decision"
  | "fc-io"
  | "fc-document"
  | "fc-database"
  | "fc-subprocess"
  | "uml-class"
  | "uml-interface"
  | "uml-actor"
  | "db-table"
  | "net-server"
  | "net-cloud"
  | "net-router"
  | "gen-container"
  | "gen-callout"
  | "custom-badge";

export type ConnectorType = "smoothstep" | "default" | "straight" | "step";

export type SaveStatus = "saved" | "unsaved" | "saving";

export type DiagramNodeData = {
  label: string;
  shape: ShapeKind;
  fillColor: string;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  opacity: number;
  shadow: boolean;
  rotation: number;
  fontFamily: string;
  fontSize: number;
  fontWeight: "normal" | "medium" | "semibold" | "bold";
  textColor: string;
  textAlign: "left" | "center" | "right";
};

export type DiagramNode = Node<DiagramNodeData, "shape">;

export type DiagramEdgeData = {
  strokeColor: string;
  strokeWidth: number;
  lineStyle: "solid" | "dashed" | "dotted";
  arrowType: "none" | "end" | "both";
  connectorType: ConnectorType;
  animated?: boolean;
  waypoint?: {
    x: number;
    y: number;
  };
};

export type DiagramEdge = Edge<DiagramEdgeData>;

export interface DiagramDocument {
  id: string;
  name: string;
  version: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  viewport: Viewport;
  metadata: {
    category: DiagramCategory;
    createdAt: string;
    updatedAt: string;
  };
}
