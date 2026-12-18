import { useEffect } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { DiagramCanvas } from "@/features/editor/components/DiagramCanvas";
import { EditorToolbar } from "@/features/editor/components/EditorToolbar";
import { PropertiesPanelShell } from "@/features/editor/components/PropertiesPanelShell";
import { ShapeLibrarySidebar } from "@/features/editor/components/ShapeLibrarySidebar";
import { useAppStore } from "@/stores/useAppStore";
import { useEditorStore } from "@/stores/useEditorStore";
import { useEditorShortcuts } from "@/features/editor/hooks/useEditorShortcuts";

export function EditorPage() {
  const activeProjectId = useAppStore((state) => state.activeProjectId);
  const projects = useAppStore((state) => state.projects);
  const loadProject = useEditorStore((state) => state.loadProject);

  useEffect(() => {
    const project = projects.find((item) => item.id === activeProjectId);
    if (project) {
      loadProject(project);
    }
  }, [activeProjectId, projects, loadProject]);

  function EditorWorkspace() {
    useEditorShortcuts();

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
  return (
    <ReactFlowProvider>
        <EditorWorkspace />
    </ReactFlowProvider>
  );
}
