import { Image as ImageIcon } from 'lucide-react';
import type { ShapeKind } from '@/types/diagram';

interface ShapeVisualProps {
  shape: ShapeKind;
  fillColor: string;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  shadow?: boolean;
  isThumbnail?: boolean;
}

export function ShapeVisual({
  shape,
  fillColor,
  borderColor,
  borderWidth,
  borderRadius,
  shadow = false,
  isThumbnail = false
}: ShapeVisualProps) {
  const strokeWidth = isThumbnail ? 2 : Math.max(borderWidth, 0);
  const shadowClass = shadow ? 'drop-shadow-sm' : '';

  switch (shape) {
    case 'diamond':
    case 'fc-decision':
      return (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={`h-full w-full overflow-visible ${shadowClass}`}
        >
          <polygon
            points="50,2 98,50 50,98 2,50"
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'triangle':
      return (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={`h-full w-full overflow-visible ${shadowClass}`}
        >
          <polygon
            points="50,3 97,96 3,96"
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'hexagon':
      return (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={`h-full w-full overflow-visible ${shadowClass}`}
        >
          <polygon
            points="22,3 78,3 98,50 78,97 22,97 2,50"
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'parallelogram':
    case 'fc-io':
      return (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={`h-full w-full overflow-visible ${shadowClass}`}
        >
          <polygon
            points="18,3 98,3 82,97 2,97"
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'fc-document':
      return (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={`h-full w-full overflow-visible ${shadowClass}`}
        >
          <path
            d="M 2,3 H 98 V 82 Q 74,97 50,84 Q 26,71 2,86 Z"
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'fc-database':
      return (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={`h-full w-full overflow-visible ${shadowClass}`}
        >
          <path
            d="M 4,18 A 46,13 0 0 1 96,18 V 82 A 46,13 0 0 1 4,82 Z"
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <ellipse
            cx="50"
            cy="18"
            rx="46"
            ry="13"
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'fc-subprocess':
      return (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={`h-full w-full overflow-visible ${shadowClass}`}
        >
          <rect
            x="2"
            y="2"
            width="96"
            height="96"
            rx="4"
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="12"
            y1="2"
            x2="12"
            y2="98"
            stroke={borderColor}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="88"
            y1="2"
            x2="88"
            y2="98"
            stroke={borderColor}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case 'uml-class':
    case 'uml-interface':
    case 'db-table':
      return (
        <div
          className={`h-full w-full overflow-hidden ${shadowClass}`}
          style={{
            backgroundColor: fillColor,
            borderColor,
            borderWidth: `${strokeWidth}px`,
            borderStyle: 'solid',
            borderRadius: `${borderRadius}px`
          }}
        >
          <div
            className="h-1/3 w-full border-b"
            style={{ borderColor }}
          />
        </div>
      );

    case 'uml-actor':
      return (
        <svg
          viewBox="0 0 100 100"
          className={`h-full w-full overflow-visible ${shadowClass}`}
        >
          <circle
            cx="50"
            cy="22"
            r="14"
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M 50,36 V 66 M 24,48 H 76 M 50,66 L 28,94 M 50,66 L 72,94"
            fill="none"
            stroke={borderColor}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'net-cloud':
      return (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={`h-full w-full overflow-visible ${shadowClass}`}
        >
          <path
            d="M 25,82 H 76 C 89,82 97,72 97,60 C 97,49 89,40 78,39 C 75,20 59,10 43,14 C 31,17 22,27 20,39 C 9,41 3,50 3,61 C 3,73 12,82 25,82 Z"
            fill={fillColor}
            stroke={borderColor}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'image':
      return (
        <div
          className={`flex h-full w-full items-center justify-center ${shadowClass}`}
          style={{
            backgroundColor: fillColor,
            borderColor,
            borderWidth: `${strokeWidth}px`,
            borderStyle: 'dashed',
            borderRadius: `${borderRadius}px`
          }}
        >
          <ImageIcon className={isThumbnail ? 'h-4 w-4 text-zinc-400' : 'h-6 w-6 text-zinc-400'} />
        </div>
      );

    case 'text':
      return (
        <div
          className="h-full w-full"
          style={{
            backgroundColor: fillColor,
            borderColor: isThumbnail ? '#a1a1aa' : borderColor,
            borderWidth: isThumbnail ? '1px' : `${strokeWidth}px`,
            borderStyle: isThumbnail ? 'dashed' : 'solid',
            borderRadius: `${borderRadius}px`
          }}
        />
      );

    default:
      return (
        <div
          className={`h-full w-full ${shadowClass}`}
          style={{
            backgroundColor: fillColor,
            borderColor,
            borderWidth: `${strokeWidth}px`,
            borderStyle: shape === 'gen-container' ? 'dashed' : 'solid',
            borderRadius: `${borderRadius}px`
          }}
        />
      );
  }
}