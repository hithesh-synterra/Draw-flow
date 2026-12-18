import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, CloudOff, Monitor, Moon, Plus, Sun } from "lucide-react";
import type { AppInfo } from "../../../../electron/ipc/channels";
import {
  CATEGORY_LABELS,
  MOCK_TEMPLATES,
} from "@/features/dashboard/data/mockDashboardData";
import { ProjectCard } from "@/features/dashboard/components/ProjectCard";
import { TemplateCard } from "@/features/dashboard/components/TemplateCard";
import { useAppStore } from "@/stores/useAppStore";
import type {
  DiagramCategory,
  DiagramProject,
  ThemeMode,
} from "@/types/project";

type CategoryFilter = "all" | DiagramCategory;

function filterProjects(
  projects: DiagramProject[],
  query: string,
  category: CategoryFilter = "all",
): DiagramProject[] {
  const normalized = query.trim().toLowerCase();

  return projects.filter((project) => {
    const matchesCategory = category === "all" || project.category === category;
    if (!matchesCategory) {
      return false;
    }

    if (!normalized) {
      return true;
    }

    const categoryLabel = CATEGORY_LABELS[project.category].toLowerCase();
    return (
      project.name.toLowerCase().includes(normalized) ||
      categoryLabel.includes(normalized)
    );
  });
}

function sortByRecent(projects: DiagramProject[]): DiagramProject[] {
  return [...projects].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export function DashboardContent() {
  const activeNav = useAppStore((state) => state.activeNav);
  const searchQuery = useAppStore((state) => state.searchQuery);
  const projects = useAppStore((state) => state.projects);
  const theme = useAppStore((state) => state.theme);
  const userProfile = useAppStore((state) => state.userProfile);
  const isLoadingProjects = useAppStore((state) => state.isLoadingProjects);
  const renameDiagram = useAppStore((state) => state.renameDiagram);
  const setActiveNav = useAppStore((state) => state.setActiveNav);
  const setTheme = useAppStore((state) => state.setTheme);
  const updateUserProfile = useAppStore((state) => state.updateUserProfile);
  const createDiagram = useAppStore((state) => state.createDiagram);
  const createFromTemplate = useAppStore((state) => state.createFromTemplate);
  const openDiagram = useAppStore((state) => state.openDiagram);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const deleteDiagram = useAppStore((state) => state.deleteDiagram);

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [profileName, setProfileName] = useState(userProfile.name);
  const [profileEmail, setProfileEmail] = useState(userProfile.email);
  const [workspaceName, setWorkspaceName] = useState(userProfile.workspaceName);
  const [profileSaved, setProfileSaved] = useState(false);
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);

  useEffect(() => {
    if (activeNav !== "settings" || !window.diagramStudio) {
      return;
    }

    let cancelled = false;
    void window.diagramStudio.system
      .getAppInfo()
      .then((info) => {
        if (!cancelled) {
          setAppInfo(info);
        }
      })
      .catch(() => {
        // Non-blocking in settings view
      });

    return () => {
      cancelled = true;
    };
  }, [activeNav]);

  const recentProjects = useMemo(
    () => sortByRecent(filterProjects(projects, searchQuery)),
    [projects, searchQuery],
  );

  const filteredMyDiagrams = useMemo(
    () => sortByRecent(filterProjects(projects, searchQuery, categoryFilter)),
    [projects, searchQuery, categoryFilter],
  );

  const filteredTemplates = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) {
      return MOCK_TEMPLATES;
    }

    return MOCK_TEMPLATES.filter((template) => {
      const categoryLabel = CATEGORY_LABELS[template.category].toLowerCase();
      return (
        template.name.toLowerCase().includes(normalized) ||
        template.description.toLowerCase().includes(normalized) ||
        categoryLabel.includes(normalized)
      );
    });
  }, [searchQuery]);

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateUserProfile({
      name: profileName.trim() || "Local Designer",
      email: profileEmail.trim() || "offline@diagram.studio",
      workspaceName: workspaceName.trim() || "Personal Workspace",
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2000);
  };

  if (activeNav === "home") {
    const homeRecent = recentProjects.slice(0, 6);
    const homeTemplates = filteredTemplates.slice(0, 3);

    return (
      <div className="space-y-8">
        <section>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                Welcome back
              </h1>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Create a new diagram, start from a template, or resume recent
                work.
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => createDiagram()}
              className="flex flex-col items-start justify-between rounded-lg border border-dashed border-zinc-300 bg-white p-4 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600 dark:hover:bg-zinc-900/80"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
                <Plus className="h-4 w-4" />
              </div>
              <div className="mt-4">
                <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  New Blank Diagram
                </h2>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Open an empty canvas ready for shapes and connectors.
                </p>
              </div>
            </button>

            {homeTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onSelect={createFromTemplate}
              />
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Recent Diagrams
            </h2>
            <button
              type="button"
              onClick={() => setActiveNav("recent")}
              className="text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              View all
            </button>
          </div>

          {isLoadingProjects && projects.length === 0 ? (
            <div className="mt-3 rounded-lg border border-zinc-200 bg-white p-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              Loading saved diagrams...
            </div>
          ) : homeRecent.length === 0 ? (
            <EmptyProjectState
              title="No matching diagrams"
              description="Try clearing your search or create a new diagram."
              onCreate={() => createDiagram()}
            />
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {homeRecent.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onOpen={openDiagram}
                  onRename={renameDiagram}
                  onToggleFavorite={toggleFavorite}
                  onDelete={deleteDiagram}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  if (activeNav === "my-diagrams") {
    const categories: CategoryFilter[] = [
      "all",
      "flowchart",
      "architecture",
      "erd",
      "uml",
      "network",
      "mindmap",
      "wireframe",
      "freeform",
    ];

    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            My Diagrams
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Browse and organize all local diagrams in your workspace.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((category) => {
            const isSelected = categoryFilter === category;
            const label =
              category === "all" ? "All" : CATEGORY_LABELS[category];

            return (
              <button
                key={category}
                type="button"
                onClick={() => setCategoryFilter(category)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                    : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {filteredMyDiagrams.length === 0 ? (
          <EmptyProjectState
            title="No diagrams found"
            description="No diagrams match your active filter or search query."
            onCreate={() => createDiagram()}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMyDiagrams.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onOpen={openDiagram}
                onRename={renameDiagram}
                onToggleFavorite={toggleFavorite}
                onDelete={deleteDiagram}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (activeNav === "recent") {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Recent
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Diagrams ordered by most recently modified.
          </p>
        </div>

        {recentProjects.length === 0 ? (
          <EmptyProjectState
            title="No recent diagrams"
            description="Create a new diagram or import an existing .dgm file."
            onCreate={() => createDiagram()}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onRename={renameDiagram}
                onOpen={openDiagram}
                onToggleFavorite={toggleFavorite}
                onDelete={deleteDiagram}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (activeNav === "templates") {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Templates
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Start quickly with structured layouts for common diagram types.
          </p>
        </div>

        {filteredTemplates.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            No templates matched &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onSelect={createFromTemplate}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (activeNav === "shared") {
    return (
      <div className="flex h-full min-h-90 items-center justify-center">
        <div className="max-w-sm rounded-lg border border-zinc-200 bg-white p-6 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
            <CloudOff className="h-5 w-5" />
          </div>
          <h1 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Shared Diagrams (Coming Soon)
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            Diagram Studio currently operates 100% offline. Cloud sync, team
            sharing, and real-time collaboration will be introduced in a future
            release.
          </p>
          <button
            type="button"
            onClick={() => setActiveNav("my-diagrams")}
            className="mt-4 inline-flex items-center rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            Go to My Diagrams
          </button>
        </div>
      </div>
    );
  }

  const themeOptions: { value: ThemeMode; label: string; icon: typeof Sun }[] =
    [
      { value: "light", label: "Light", icon: Sun },
      { value: "dark", label: "Dark", icon: Moon },
      { value: "system", label: "System", icon: Monitor },
    ];

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Settings
        </h1>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          Configure appearance, local workspace identity, and runtime
          preferences.
        </p>
      </div>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Appearance
        </h2>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          Choose how Diagram Studio looks on this device.
        </p>

        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {themeOptions.map((option) => {
            const Icon = option.icon;
            const isSelected = theme === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setTheme(option.value)}
                className={`flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                    : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {option.label}
              </button>
            );
          })}
        </div>
      </section>

      <form
        onSubmit={handleSaveProfile}
        className="space-y-4 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div>
          <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Local Profile
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Used for document metadata and local workspace labeling.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Display Name
            </span>
            <input
              type="text"
              value={profileName}
              onChange={(event) => setProfileName(event.target.value)}
              className="h-8 w-full rounded-md border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Email
            </span>
            <input
              type="email"
              value={profileEmail}
              onChange={(event) => setProfileEmail(event.target.value)}
              className="h-8 w-full rounded-md border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Workspace Name
          </span>
          <input
            type="text"
            value={workspaceName}
            onChange={(event) => setWorkspaceName(event.target.value)}
            className="h-8 w-full rounded-md border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </label>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            className="inline-flex h-8 items-center rounded-md bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Save Profile
          </button>

          {profileSaved ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <Check className="h-3.5 w-3.5" />
              Saved
            </span>
          ) : null}
        </div>
      </form>

      {appInfo ? (
        <section className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Application Info
          </h2>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-zinc-600 dark:text-zinc-400 sm:grid-cols-4">
            <div>
              <dt className="text-[11px] text-zinc-400">Version</dt>
              <dd className="font-mono text-zinc-900 dark:text-zinc-100">
                {appInfo.version}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-zinc-400">Electron</dt>
              <dd className="font-mono text-zinc-900 dark:text-zinc-100">
                {appInfo.electronVersion}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-zinc-400">Chromium</dt>
              <dd className="font-mono text-zinc-900 dark:text-zinc-100">
                {appInfo.chromeVersion}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-zinc-400">Platform</dt>
              <dd className="font-mono text-zinc-900 dark:text-zinc-100">
                {appInfo.platform} ({appInfo.arch})
              </dd>
            </div>
          </dl>
        </section>
      ) : null}
    </div>
  );
}

function EmptyProjectState({
  title,
  description,
  onCreate,
}: {
  title: string;
  description: string;
  onCreate: () => void;
}) {
  return (
    <div className="mt-3 rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center dark:border-zinc-700 dark:bg-zinc-900">
      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
        {title}
      </p>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
        {description}
      </p>
      <button
        type="button"
        onClick={onCreate}
        className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        <Plus className="h-3.5 w-3.5" />
        New Diagram
      </button>
    </div>
  );
}
