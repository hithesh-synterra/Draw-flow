import { ArrowLeft, Layers } from 'lucide-react';
import { CATEGORY_LABELS } from '@/features/dashboard/data/mockDashboardData';
import { useAppStore } from '@/stores/useAppStore';

export function EditorPlaceholder() {
  const activeProjectId = useAppStore((state) => state.activeProjectId);
  const projects = useAppStore((state) => state.projects);
  const returnToDashboard = useAppStore((state) => state.returnToDashboard);

  const activeProject = projects.find((item) => item.id === activeProjectId) ?? null;

  return (
    <div className="flex h-full flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="flex h-12 items-center justify-between border-b border-zinc-200 bg-white px-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={returnToDashboard}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </button>

          <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-700" />

          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-zinc-500" />
            <span className="text-sm font-medium">
              {activeProject?.name ?? 'Untitled Diagram'}
            </span>
            {activeProject ? (
              <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[11px] text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {CATEGORY_LABELS[activeProject.category]}
              </span>
            ) : null}
          </div>
        </div>

        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Milestone 3 Canvas Target
        </span>
      </header>

      <main className="flex flex-1 items-center justify-center p-6">
        <div className="max-w-md rounded-lg border border-dashed border-zinc-300 bg-white p-6 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <h1 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Editor Workspace Ready for Milestone 3
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            Opened <span className="font-medium text-zinc-800 dark:text-zinc-200">{activeProject?.name ?? 'Untitled Diagram'}</span>. In Milestone 3, this area will mount the full React Flow canvas, left shape library, top editor toolbar, and properties panel.
          </p>
        </div>
      </main>
    </div>
  );
}