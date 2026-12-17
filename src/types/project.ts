export type AppView = "dashboard" | "editor";

export type DashboardNavItem =
  | "home"
  | "my-diagrams"
  | "recent"
  | "templates"
  | "shared"
  | "settings";

export type ThemeMode = "light" | "dark" | "system";

export type DiagramCategory =
  | "flowchart"
  | "uml"
  | "erd"
  | "architecture"
  | "network"
  | "mindmap"
  | "wireframe"
  | "freeform";

export interface DiagramProject {
  id: string;
  name: string;
  category: DiagramCategory;
  createdAt: string;
  updatedAt: string;
  nodeCount: number;
  isFavorite: boolean;
  isShared: boolean;
}

export interface DiagramTemplate {
  id: string;
  name: string;
  description: string;
  category: DiagramCategory;
  nodeCount: number;
}

export interface UserProfile {
  name: string;
  email: string;
  workspaceName: string;
}
