import { useEffect } from "react";
import { AlertTriangle, RotateCcw, X } from "lucide-react";
import { DashboardContent } from "@/features/dashboard/components/DashboardContent";
import { DashboardHeader } from "@/features/dashboard/components/DashboardHeader";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import { useAppStore } from "@/stores/useAppStore";

export function DashboardPage() {
  const initializePersistence = useAppStore(
    (state) => state.initializePersistence,
  );
  const recoverySnapshots = useAppStore((state) => state.recoverySnapshots);
  const persistenceError = useAppStore((state) => state.persistenceError);
  const restoreRecoverySnapshot = useAppStore(
    (state) => state.restoreRecoverySnapshot,
  );
  const discardRecoverySnapshot = useAppStore(
    (state) => state.discardRecoverySnapshot,
  );
  const clearPersistenceError = useAppStore(
    (state) => state.clearPersistenceError,
  );

  useEffect(() => {
    void initializePersistence();
  }, [initializePersistence]);

  return (
    <div className="flex h-full overflow-hidden bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <DashboardSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader />

        {persistenceError ? (
          <div className="flex items-center justify-between border-b border-red-200 bg-red-50 px-6 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            <span>{persistenceError}</span>
            <button
              type="button"
              onClick={clearPersistenceError}
              aria-label="Dismiss error"
              className="rounded p-0.5 hover:bg-red-100 dark:hover:bg-red-900/40"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        {recoverySnapshots.length > 0 ? (
          <div className="border-b border-amber-200 bg-amber-50 px-6 py-2.5 text-xs dark:border-amber-900/50 dark:bg-amber-950/30">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  Found {recoverySnapshots.length} unsaved recovery{" "}
                  {recoverySnapshots.length === 1 ? "diagram" : "diagrams"} from
                  a previous session:{" "}
                  <strong>{recoverySnapshots[0]?.name}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                {recoverySnapshots[0] ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        void restoreRecoverySnapshot(
                          recoverySnapshots[0]!.documentId,
                        )
                      }
                      className="inline-flex h-7 items-center gap-1 rounded border border-amber-300 bg-white px-2.5 font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-zinc-900 dark:text-amber-200 dark:hover:bg-zinc-800"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void discardRecoverySnapshot(
                          recoverySnapshots[0]!.documentId,
                        )
                      }
                      className="inline-flex h-7 items-center rounded px-2 text-amber-800 hover:bg-amber-100 dark:text-amber-300 dark:hover:bg-amber-900/40"
                    >
                      Discard
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-6xl">
            <DashboardContent />
          </div>
        </main>
      </div>
    </div>
  );
}