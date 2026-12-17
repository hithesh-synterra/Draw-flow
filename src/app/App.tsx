import { useEffect } from 'react';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { EditorPlaceholder } from '@/features/editor/EditorPlaceholder';
import { useAppStore } from '@/stores/useAppStore';

export function App() {
  const activeView = useAppStore((state) => state.activeView);
  const theme = useAppStore((state) => state.theme);

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldUseDark = theme === 'dark' || (theme === 'system' && mediaQuery.matches);
      root.classList.toggle('dark', shouldUseDark);
    };

    applyTheme();
    mediaQuery.addEventListener('change', applyTheme);

    return () => {
      mediaQuery.removeEventListener('change', applyTheme);
    };
  }, [theme]);

  if (activeView === 'editor') {
    return <EditorPlaceholder />;
  }

  return <DashboardPage />;
}