import type { DiagramCategory, DiagramProject, DiagramTemplate, UserProfile } from '@/types/project';

export const CATEGORY_LABELS: Record<DiagramCategory, string> = {
  flowchart: 'Flowchart',
  uml: 'UML',
  erd: 'ER Diagram',
  architecture: 'Architecture',
  network: 'Network',
  mindmap: 'Mind Map',
  wireframe: 'Wireframe',
  freeform: 'Freeform'
};

export const INITIAL_USER_PROFILE: UserProfile = {
  name: 'Local Designer',
  email: 'offline@diagram.studio',
  workspaceName: 'Personal Workspace'
};

export const MOCK_PROJECTS: DiagramProject[] = [
  {
    id: 'diag_arch_01',
    name: 'Core Platform Architecture',
    category: 'architecture',
    createdAt: '2026-12-10T09:15:00.000Z',
    updatedAt: '2026-12-17T08:40:00.000Z',
    nodeCount: 18,
    isFavorite: true,
    isShared: false
  },
  {
    id: 'diag_flow_02',
    name: 'Checkout & Payment Flow',
    category: 'flowchart',
    createdAt: '2026-12-12T14:20:00.000Z',
    updatedAt: '2026-12-16T17:05:00.000Z',
    nodeCount: 14,
    isFavorite: true,
    isShared: false
  },
  {
    id: 'diag_erd_03',
    name: 'Billing Database Schema',
    category: 'erd',
    createdAt: '2026-12-08T11:00:00.000Z',
    updatedAt: '2026-12-15T12:30:00.000Z',
    nodeCount: 9,
    isFavorite: false,
    isShared: false
  },
  {
    id: 'diag_uml_04',
    name: 'Auth Service Sequence',
    category: 'uml',
    createdAt: '2026-12-05T16:45:00.000Z',
    updatedAt: '2026-12-14T10:12:00.000Z',
    nodeCount: 11,
    isFavorite: false,
    isShared: false
  },
  {
    id: 'diag_net_05',
    name: 'Production VPC Topology',
    category: 'network',
    createdAt: '2026-12-02T08:00:00.000Z',
    updatedAt: '2026-12-11T19:50:00.000Z',
    nodeCount: 22,
    isFavorite: false,
    isShared: false
  }
];

export const MOCK_TEMPLATES: DiagramTemplate[] = [
  {
    id: 'tpl_blank',
    name: 'Blank Canvas',
    description: 'Start from a clean infinite canvas with default grid settings.',
    category: 'freeform',
    nodeCount: 0
  },
  {
    id: 'tpl_flowchart',
    name: 'Process Flowchart',
    description: 'Standard start/end, decision branches, and process blocks.',
    category: 'flowchart',
    nodeCount: 7
  },
  {
    id: 'tpl_architecture',
    name: 'Microservices Architecture',
    description: 'API gateway, service nodes, message broker, and data stores.',
    category: 'architecture',
    nodeCount: 10
  },
  {
    id: 'tpl_erd',
    name: 'Entity Relationship Model',
    description: 'Relational tables with primary keys and foreign key connectors.',
    category: 'erd',
    nodeCount: 6
  },
  {
    id: 'tpl_uml',
    name: 'UML Class Diagram',
    description: 'Object classes, interfaces, inheritance, and composition links.',
    category: 'uml',
    nodeCount: 5
  },
  {
    id: 'tpl_mindmap',
    name: 'Product Mind Map',
    description: 'Central topic node with hierarchical idea branches.',
    category: 'mindmap',
    nodeCount: 8
  }
];