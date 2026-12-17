import { ArrowRight, Database, GitBranch, Network, Shapes, Workflow } from 'lucide-react';
import { CATEGORY_LABELS } from '@/features/dashboard/data/mockDashboardData';
import type { DiagramCategory, DiagramTemplate } from '@/types/project';

interface TemplateCardProps {
  template: DiagramTemplate;
  onSelect: (templateId: string) => void;
}

function TemplateIcon({ category }: { category: DiagramCategory }) {
  const className = 'h-4 w-4 text-zinc-700 dark:text-zinc-200';
  switch (category) {
    case 'flowchart':
      return <Workflow className={className} />;
    case 'architecture':
    case 'uml':
      return <GitBranch className={className} />;
    case 'erd':
      return <Database className={className} />;
    case 'network':
      return <Network className={className} />;
    default:
      return <Shapes className={className} />;
  }
}

export function TemplateCard({ template, onSelect }: TemplateCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(template.id)}
      className="group flex flex-col justify-between rounded-lg border border-zinc-200 bg-white p-4 text-left transition-colors hover:border-zinc-300 hover:bg-zinc-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/80"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
            <TemplateIcon category={template.category} />
          </div>
          <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {CATEGORY_LABELS[template.category]}
          </span>
        </div>

        <h3 className="mt-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
          {template.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          {template.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:text-zinc-300">
        <span>
          {template.nodeCount === 0 ? 'Empty canvas' : `${template.nodeCount} starter nodes`}
        </span>
        <span className="inline-flex items-center gap-1 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:group-hover:text-zinc-100">
          Use
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </button>
  );
}