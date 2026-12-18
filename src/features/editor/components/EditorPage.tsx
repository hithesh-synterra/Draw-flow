import { useEffect } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { DiagramCanvas } from "@/features/editor/components/DiagramCanvas";
import { EditorToolbar } from "@/features/editor/components/EditorToolbar";
import { PropertiesPanelShell } from "@/features/editor/components/PropertiesPanelShell";
import { ShapeLibrarySidebar } from "@/features/editor/components/ShapeLibrarySidebar";
import { useEditorShortcuts } from "@/features/editor/hooks/useEditorShortcuts";
import { useAppStore } from "@/stores/useAppStore";
import { useEditorStore } from "@/stores/useEditorStore";

function EditorWorkspace() {
  useEditorShortcuts();

  const saveStatus = useEditorStore((state) => state.saveStatus);
  const updatedAt = useEditorStore((state) => state.updatedAt);
  const saveDocument = useEditorStore((state) => state.saveDocument);
  const writeRecoverySnapshot = useEditorStore(
    (state) => state.writeRecoverySnapshot,
  );

  // Tier 1: write crash-recovery snapshot quickly after edits
  useEffect(() => {
    if (saveStatus !== "unsaved") {
      return;
    }

    const recoveryTimer = window.setTimeout(() => {
      void writeRecoverySnapshot();
    }, 1200);

    return () => {
      window.clearTimeout(recoveryTimer);
    };
  }, [saveStatus, updatedAt, writeRecoverySnapshot]);

  // Tier 2: auto-save full .dgm file after brief idle pause
  useEffect(() => {
    if (saveStatus !== "unsaved") {
      return;
    }

    const autoSaveTimer = window.setTimeout(() => {
      void saveDocument();
    }, 4000);

    return () => {
      window.clearTimeout(autoSaveTimer);
    };
  }, [saveStatus, updatedAt, saveDocument]);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <EditorToolbar />
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <ShapeLibrarySidebar />
        <DiagramCanvas />
        <PropertiesPanelShell />
      </div>
    </div>
  );
}

export function EditorPage() {
  const activeDocument = useAppStore((state) => state.activeDocument);
  const recoverySnapshots = useAppStore((state) => state.recoverySnapshots);
  const loadDocument = useEditorStore((state) => state.loadDocument);

  useEffect(() => {
    if (!activeDocument) {
      return;
    }

    const isRestoredRecovery = recoverySnapshots.some(
      (snapshot) => snapshot.documentId === activeDocument.id,
    );

    loadDocument(activeDocument, isRestoredRecovery ? "unsaved" : "saved");
  }, [activeDocument, recoverySnapshots, loadDocument]);

  return (
    <ReactFlowProvider>
      <EditorWorkspace />
    </ReactFlowProvider>
  );
}