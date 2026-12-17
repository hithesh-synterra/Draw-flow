import type { XYPosition } from '@xyflow/react';
import type { DiagramNode, ShapeCategoryId, ShapeKind } from '@/types/diagram';

export interface ShapeCategoryMeta {
  id: ShapeCategoryId;
  label: string;
}

export interface ShapeDefinition {
  kind: ShapeKind;
  category: ShapeCategoryId;
  label: string;
  defaultText: string;
  defaultWidth: number;
  defaultHeight: number;
  defaultFill: string;
  defaultBorder: string;
  defaultBorderRadius: number;
}

export const SHAPE_CATEGORIES: ShapeCategoryMeta[] = [
  { id: 'basic', label: 'Basic Shapes' },
  { id: 'flowchart', label: 'Flowchart' },
  { id: 'uml', label: 'UML' },
  { id: 'database', label: 'Database' },
  { id: 'network', label: 'Network' },
  { id: 'general', label: 'General' },
  { id: 'custom', label: 'Custom Shapes' }
];

export const SHAPE_DEFINITIONS: ShapeDefinition[] = [
  // Basic Shapes
  {
    kind: 'rectangle',
    category: 'basic',
    label: 'Rectangle',
    defaultText: 'Rectangle',
    defaultWidth: 140,
    defaultHeight: 72,
    defaultFill: '#ffffff',
    defaultBorder: '#3f3f46',
    defaultBorderRadius: 4
  },
  {
    kind: 'rounded-rectangle',
    category: 'basic',
    label: 'Rounded Rectangle',
    defaultText: 'Rounded Box',
    defaultWidth: 150,
    defaultHeight: 72,
    defaultFill: '#ffffff',
    defaultBorder: '#3f3f46',
    defaultBorderRadius: 14
  },
  {
    kind: 'circle',
    category: 'basic',
    label: 'Circle',
    defaultText: 'Circle',
    defaultWidth: 96,
    defaultHeight: 96,
    defaultFill: '#ffffff',
    defaultBorder: '#3f3f46',
    defaultBorderRadius: 999
  },
  {
    kind: 'ellipse',
    category: 'basic',
    label: 'Ellipse',
    defaultText: 'Ellipse',
    defaultWidth: 150,
    defaultHeight: 84,
    defaultFill: '#ffffff',
    defaultBorder: '#3f3f46',
    defaultBorderRadius: 999
  },
  {
    kind: 'diamond',
    category: 'basic',
    label: 'Diamond',
    defaultText: 'Diamond',
    defaultWidth: 120,
    defaultHeight: 100,
    defaultFill: '#ffffff',
    defaultBorder: '#3f3f46',
    defaultBorderRadius: 0
  },
  {
    kind: 'triangle',
    category: 'basic',
    label: 'Triangle',
    defaultText: 'Triangle',
    defaultWidth: 120,
    defaultHeight: 100,
    defaultFill: '#ffffff',
    defaultBorder: '#3f3f46',
    defaultBorderRadius: 0
  },
  {
    kind: 'hexagon',
    category: 'basic',
    label: 'Hexagon',
    defaultText: 'Hexagon',
    defaultWidth: 140,
    defaultHeight: 84,
    defaultFill: '#ffffff',
    defaultBorder: '#3f3f46',
    defaultBorderRadius: 0
  },
  {
    kind: 'parallelogram',
    category: 'basic',
    label: 'Parallelogram',
    defaultText: 'Parallelogram',
    defaultWidth: 150,
    defaultHeight: 72,
    defaultFill: '#ffffff',
    defaultBorder: '#3f3f46',
    defaultBorderRadius: 0
  },
  {
    kind: 'text',
    category: 'basic',
    label: 'Text',
    defaultText: 'Text Label',
    defaultWidth: 130,
    defaultHeight: 44,
    defaultFill: 'transparent',
    defaultBorder: 'transparent',
    defaultBorderRadius: 4
  },
  {
    kind: 'sticky-note',
    category: 'basic',
    label: 'Sticky Note',
    defaultText: 'Add a note...',
    defaultWidth: 156,
    defaultHeight: 124,
    defaultFill: '#fef9c3',
    defaultBorder: '#eab308',
    defaultBorderRadius: 6
  },
  {
    kind: 'image',
    category: 'basic',
    label: 'Image',
    defaultText: 'Image Frame',
    defaultWidth: 160,
    defaultHeight: 110,
    defaultFill: '#f4f4f5',
    defaultBorder: '#a1a1aa',
    defaultBorderRadius: 8
  },

  // Flowchart Shapes
  {
    kind: 'fc-start-end',
    category: 'flowchart',
    label: 'Start / End',
    defaultText: 'Start / End',
    defaultWidth: 144,
    defaultHeight: 56,
    defaultFill: '#ecfdf5',
    defaultBorder: '#10b981',
    defaultBorderRadius: 999
  },
  {
    kind: 'fc-process',
    category: 'flowchart',
    label: 'Process',
    defaultText: 'Process Step',
    defaultWidth: 156,
    defaultHeight: 72,
    defaultFill: '#eff6ff',
    defaultBorder: '#3b82f6',
    defaultBorderRadius: 6
  },
  {
    kind: 'fc-decision',
    category: 'flowchart',
    label: 'Decision',
    defaultText: 'Condition?',
    defaultWidth: 132,
    defaultHeight: 108,
    defaultFill: '#fffbeb',
    defaultBorder: '#f59e0b',
    defaultBorderRadius: 0
  },
  {
    kind: 'fc-io',
    category: 'flowchart',
    label: 'Input / Output',
    defaultText: 'Input / Output',
    defaultWidth: 156,
    defaultHeight: 72,
    defaultFill: '#f5f3ff',
    defaultBorder: '#8b5cf6',
    defaultBorderRadius: 0
  },
  {
    kind: 'fc-document',
    category: 'flowchart',
    label: 'Document',
    defaultText: 'Document',
    defaultWidth: 148,
    defaultHeight: 84,
    defaultFill: '#ffffff',
    defaultBorder: '#52525b',
    defaultBorderRadius: 4
  },
  {
    kind: 'fc-database',
    category: 'flowchart',
    label: 'Database',
    defaultText: 'Database',
    defaultWidth: 128,
    defaultHeight: 96,
    defaultFill: '#f8fafc',
    defaultBorder: '#475569',
    defaultBorderRadius: 4
  },
  {
    kind: 'fc-subprocess',
    category: 'flowchart',
    label: 'Subprocess',
    defaultText: 'Subprocess',
    defaultWidth: 156,
    defaultHeight: 72,
    defaultFill: '#f0f9ff',
    defaultBorder: '#0284c7',
    defaultBorderRadius: 4
  },

  // UML
  {
    kind: 'uml-class',
    category: 'uml',
    label: 'UML Class',
    defaultText: 'ClassName',
    defaultWidth: 168,
    defaultHeight: 104,
    defaultFill: '#ffffff',
    defaultBorder: '#3f3f46',
    defaultBorderRadius: 4
  },
  {
    kind: 'uml-interface',
    category: 'uml',
    label: 'Interface',
    defaultText: '<<interface>>',
    defaultWidth: 160,
    defaultHeight: 88,
    defaultFill: '#ffffff',
    defaultBorder: '#3f3f46',
    defaultBorderRadius: 4
  },
  {
    kind: 'uml-actor',
    category: 'uml',
    label: 'Actor',
    defaultText: 'User Actor',
    defaultWidth: 96,
    defaultHeight: 108,
    defaultFill: '#ffffff',
    defaultBorder: '#3f3f46',
    defaultBorderRadius: 6
  },

  // Database
  {
    kind: 'db-table',
    category: 'database',
    label: 'Entity Table',
    defaultText: 'users_table',
    defaultWidth: 172,
    defaultHeight: 112,
    defaultFill: '#ffffff',
    defaultBorder: '#334155',
    defaultBorderRadius: 6
  },

  // Network
  {
    kind: 'net-server',
    category: 'network',
    label: 'Server Node',
    defaultText: 'API Server',
    defaultWidth: 148,
    defaultHeight: 80,
    defaultFill: '#f8fafc',
    defaultBorder: '#334155',
    defaultBorderRadius: 8
  },
  {
    kind: 'net-cloud',
    category: 'network',
    label: 'Cloud Service',
    defaultText: 'Cloud VPC',
    defaultWidth: 156,
    defaultHeight: 88,
    defaultFill: '#f0f9ff',
    defaultBorder: '#0ea5e9',
    defaultBorderRadius: 24
  },
  {
    kind: 'net-router',
    category: 'network',
    label: 'Router / Gateway',
    defaultText: 'Gateway',
    defaultWidth: 140,
    defaultHeight: 72,
    defaultFill: '#fafafa',
    defaultBorder: '#52525b',
    defaultBorderRadius: 8
  },

  // General
  {
    kind: 'gen-container',
    category: 'general',
    label: 'Group Frame',
    defaultText: 'Container',
    defaultWidth: 220,
    defaultHeight: 140,
    defaultFill: '#fafafa',
    defaultBorder: '#a1a1aa',
    defaultBorderRadius: 8
  },
  {
    kind: 'gen-callout',
    category: 'general',
    label: 'Callout',
    defaultText: 'Annotation',
    defaultWidth: 150,
    defaultHeight: 72,
    defaultFill: '#ffffff',
    defaultBorder: '#71717a',
    defaultBorderRadius: 8
  },

  // Custom Shapes
  {
    kind: 'custom-badge',
    category: 'custom',
    label: 'Status Pill',
    defaultText: 'Milestone',
    defaultWidth: 132,
    defaultHeight: 44,
    defaultFill: '#f4f4f5',
    defaultBorder: '#27272a',
    defaultBorderRadius: 999
  }
];

const SHAPE_BY_KIND = new Map<ShapeKind, ShapeDefinition>(
  SHAPE_DEFINITIONS.map((shape) => [shape.kind, shape])
);

export function getShapeDefinition(kind: ShapeKind): ShapeDefinition {
  return SHAPE_BY_KIND.get(kind) ?? SHAPE_DEFINITIONS[0]!;
}

export function isShapeKind(value: string): value is ShapeKind {
  return SHAPE_BY_KIND.has(value as ShapeKind);
}

export function createDiagramNode(
  kind: ShapeKind,
  position: XYPosition,
  customLabel?: string
): DiagramNode {
  const def = getShapeDefinition(kind);
  const id = `node_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  return {
    id,
    type: 'shape',
    position,
    width: def.defaultWidth,
    height: def.defaultHeight,
    data: {
      label: customLabel ?? def.defaultText,
      shape: def.kind,
      fillColor: def.defaultFill,
      borderColor: def.defaultBorder,
      borderWidth: def.kind === 'text' ? 0 : 1.5,
      borderRadius: def.defaultBorderRadius,
      opacity: 1,
      shadow: false,
      rotation: 0,
      fontFamily: 'Inter',
      fontSize: 13,
      fontWeight: 'medium',
      textColor: '#18181b',
      textAlign: 'center'
    }
  };
}