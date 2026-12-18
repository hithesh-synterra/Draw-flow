import { useRef, useState, type ChangeEvent } from "react";
import { FolderOpen, Moon, Plus, Search, Sun, Upload, X } from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";
import type { DiagramCategory } from "@/types/project";

const VALID_CATEGORIES = new Set<DiagramCategory>([
  "flowchart",
  "uml",
  "erd",
  "architecture",
  "network",
  "mindmap",
  "wireframe",
  "freeform",
]);

function parseDiagramCategory(value: unknown): DiagramCategory {
  if (
    typeof value === "string" &&
    VALID_CATEGORIES.has(value as DiagramCategory)
  ) {
    return value as DiagramCategory;
  }
  return "freeform";
}

export function DashboardHeader() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const searchQuery = useAppStore((state) => state.searchQuery);
  const setSearchQuery = useAppStore((state) => state.setSearchQuery);
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const createDiagram = useAppStore((state) => state.createDiagram);
  const importDiagram = useAppStore((state) => state.importDiagram);

  const isDark = theme === "dark";
  const openFromDisk = useAppStore((state) => state.openFromDisk);

  const handleToggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const handleImportClick = () => {
    setImportError(null);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    try {
      const content = await file.text();
      const parsed: unknown = JSON.parse(content);

      if (
        typeof parsed !== "object" ||
        parsed === null ||
        Array.isArray(parsed)
      ) {
        throw new Error("Diagram file must contain a JSON object.");
      }

      const record = parsed as Record<string, unknown>;

      const fallbackName = file.name.replace(/\.(dgm|json)$/i, "");
      const name =
        typeof record["name"] === "string" && record["name"].trim()
          ? record["name"].trim()
          : fallbackName;
      const nodeCount = Array.isArray(record["nodes"])
        ? record["nodes"].length
        : 0;
      const category = parseDiagramCategory(record["category"]);
      await importDiagram(name, category, nodeCount, parsed);
    } catch (err) {
      setImportError(
        err instanceof Error
          ? err.message
          : "Unable to import the selected diagram file.",
      );
    }
  };

  return (
    <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex h-14 items-center justify-between gap-4 px-6">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search diagrams and templates..."
            aria-label="Search diagrams and templates"
            className="h-8 w-full rounded-md border border-zinc-200 bg-zinc-50 pr-8 pl-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600 dark:focus:bg-zinc-950"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => void openFromDisk()}
            title="Open a .dgm file from disk"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            Open
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".dgm,.json,application/json"
            onChange={(event) => void handleFileChange(event)}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleImportClick}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Upload className="h-3.5 w-3.5" />
            Import
          </button>

          <button
            type="button"
            onClick={() => createDiagram()}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <Plus className="h-3.5 w-3.5" />
            New Diagram
          </button>
        </div>
      </div>

      {importError ? (
        <div className="flex items-center justify-between border-t border-red-200 bg-red-50 px-6 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          <span>{importError}</span>
          <button
            type="button"
            onClick={() => setImportError(null)}
            aria-label="Dismiss import error"
            className="rounded p-0.5 hover:bg-red-100 dark:hover:bg-red-900/40"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </header>
  );
}
