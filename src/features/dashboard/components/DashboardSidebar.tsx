import type { ComponentType } from "react";
import {
  Clock,
  FolderKanban,
  House,
  Layers,
  LayoutTemplate,
  Settings,
  Users,
} from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";
import type { DashboardNavItem } from "@/types/project";

interface NavConfig {
  id: DashboardNavItem;
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: string;
}

const PRIMARY_NAV_ITEMS: NavConfig[] = [
  { id: "home", label: "Home", icon: House },
  { id: "my-diagrams", label: "My Diagrams", icon: FolderKanban },
  { id: "recent", label: "Recent", icon: Clock },
  { id: "templates", label: "Templates", icon: LayoutTemplate },
  { id: "shared", label: "Shared", icon: Users, badge: "Soon" },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "DS";
  }
  const first = parts[0]?.[0] ?? "D";
  const second = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${second}`.toUpperCase();
}

export function DashboardSidebar() {
  const activeNav = useAppStore((state) => state.activeNav);
  const setActiveNav = useAppStore((state) => state.setActiveNav);
  const userProfile = useAppStore((state) => state.userProfile);

  return (
    <aside
      aria-label="Dashboard navigation"
      className="flex h-full w-60 shrink-0 flex-col border-r border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="flex h-14 items-center gap-2.5 border-b border-zinc-200 px-4 dark:border-zinc-800">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
          <Layers className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Diagram Studio
          </p>
          <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
            {userProfile.workspaceName}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNav(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                isActive
                  ? "bg-zinc-200/80 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.badge ? (
                <span className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}

        <div className="pt-2">
          <button
            type="button"
            onClick={() => setActiveNav("settings")}
            aria-current={activeNav === "settings" ? "page" : undefined}
            className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors ${
              activeNav === "settings"
                ? "bg-zinc-200/80 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                : "text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100"
            }`}
          >
            <Settings className="h-4 w-4 shrink-0" />
            <span>Settings</span>
          </button>
        </div>
      </nav>

      <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => setActiveNav("settings")}
          className="flex w-full items-center gap-2.5 rounded-md p-1.5 text-left transition-colors hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70"
          title="Open profile settings"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-300 bg-white text-xs font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
            {getInitials(userProfile.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
              {userProfile.name}
            </p>
            <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
              {userProfile.email}
            </p>
          </div>
        </button>
      </div>
    </aside>
  );
}
