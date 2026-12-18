import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  Database,
  GitBranch,
  Network,
  Pencil,
  Shapes,
  Star,
  Trash,
  Workflow,
} from "lucide-react";
import { CATEGORY_LABELS } from "@/features/dashboard/data/mockDashboardData";
import type { DiagramCategory, DiagramProject } from "@/types/project";

interface ProjectCardProps {
  project: DiagramProject;
  onOpen: (projectId: string) => void;
  onRename: (projectId: string, name: string) => void;
  onToggleFavorite: (projectId: string) => void;
  onDelete: (projectId: string) => void;
}

function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function CategoryPreviewIcon({ category }: { category: DiagramCategory }) {
  const className = "h-7 w-7 text-zinc-400 dark:text-zinc-500";
  switch (category) {
    case "flowchart":
      return <Workflow className={className} />;
    case "architecture":
    case "uml":
      return <GitBranch className={className} />;
    case "erd":
      return <Database className={className} />;
    case "network":
      return <Network className={className} />;
    default:
      return <Shapes className={className} />;
  }
}

export function ProjectCard({
  project,
  onOpen,
  onRename,
  onToggleFavorite,
  onDelete,
}: ProjectCardProps) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [draftName, setDraftName] = useState(project.name);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraftName(project.name);
  }, [project.name]);

  useEffect(() => {
    if (isRenaming && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isRenaming]);

  const commitRename = () => {
    const trimmed = draftName.trim();
    setIsRenaming(false);
    if (trimmed && trimmed !== project.name) {
      onRename(project.id, trimmed);
    } else {
      setDraftName(project.name);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitRename();
    } else if (event.key === "Escape") {
      event.preventDefault();
      setDraftName(project.name);
      setIsRenaming(false);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700">
      <button
        type="button"
        onClick={() => onOpen(project.id)}
        className="flex h-32 w-full items-center justify-center border-b border-zinc-100 bg-zinc-50/80 transition-colors group-hover:bg-zinc-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-inset dark:border-zinc-800 dark:bg-zinc-950/60 dark:group-hover:bg-zinc-950"
      >
        <div className="flex h-16 w-28 items-center justify-center rounded-md border border-dashed border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900">
          <CategoryPreviewIcon category={project.category} />
        </div>
      </button>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div className="flex items-start justify-between gap-2">
          {isRenaming ? (
            <input
              ref={inputRef}
              type="text"
              value={draftName}
              onChange={(event) => setDraftName(event.target.value)}
              onBlur={commitRename}
              onKeyDown={handleKeyDown}
              aria-label="Rename diagram"
              className="h-6 min-w-0 flex-1 rounded border border-zinc-400 bg-white px-1.5 text-sm font-medium text-zinc-900 focus:outline-none dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
            />
          ) : (
            <button
              type="button"
              onClick={() => onOpen(project.id)}
              className="min-w-0 flex-1 text-left focus-visible:outline-none"
            >
              <h3 className="truncate text-sm font-medium text-zinc-900 group-hover:text-zinc-700 dark:text-zinc-100 dark:group-hover:text-white">
                {project.name}
              </h3>
            </button>
          )}

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={() => setIsRenaming(true)}
              aria-label={`Rename ${project.name}`}
              title="Rename diagram"
              className="rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(project.id)}
              aria-label={
                project.isFavorite
                  ? "Remove from favorites"
                  : "Add to favorites"
              }
              title={project.isFavorite ? "Unfavorite" : "Favorite"}
              className={`rounded p-1 transition-colors ${
                project.isFavorite
                  ? "text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${project.isFavorite ? "fill-current" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={() => onDelete(project.id)}
              aria-label={`Delete ${project.name}`}
              title="Delete diagram"
              className="rounded p-1 text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
            >
              <Trash className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
          <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {CATEGORY_LABELS[project.category]}
          </span>
          <span>
            {project.nodeCount} nodes · {formatRelativeDate(project.updatedAt)}
          </span>
        </div>
      </div>
    </article>
  );
}