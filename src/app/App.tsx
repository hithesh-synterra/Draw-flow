import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Cpu, Layers, RefreshCw, ShieldCheck } from 'lucide-react';
import type { AppInfo, PingResult } from '../../electron/ipc/channels';

export function App() {
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);
  const [pingResult, setPingResult] = useState<PingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState<boolean>(false);

  const runHealthCheck = useCallback(async () => {
    if (!window.diagramStudio) {
      setError('Electron preload bridge is unavailable.');
      return;
    }

    setIsChecking(true);
    setError(null);

    try {
      const [info, ping] = await Promise.all([
        window.diagramStudio.system.getAppInfo(),
        window.diagramStudio.system.ping('milestone-1-ready')
      ]);
      setAppInfo(info);
      setPingResult(ping);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to communicate with main process.');
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    void runHealthCheck();
  }, [runHealthCheck]);

  return (
    <div className="flex h-full flex-col bg-zinc-50 text-zinc-900">
      <header className="flex h-12 items-center justify-between border-b border-zinc-200 bg-white px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 bg-zinc-900 text-white">
            <Layers className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight">Diagram Studio</span>
          <span className="rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600">
            Milestone 1
          </span>
        </div>

        <button
          type="button"
          onClick={() => void runHealthCheck()}
          disabled={isChecking}
          className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isChecking ? 'animate-spin' : ''}`} />
          Verify IPC
        </button>
      </header>

      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-xl rounded-lg border border-zinc-200 bg-white p-6 shadow-xs">
          <div className="flex items-start justify-between gap-4 border-b border-zinc-100 pb-4">
            <div>
              <h1 className="text-base font-semibold text-zinc-900">Desktop Foundation Ready</h1>
              <p className="mt-1 text-xs text-zinc-500">
                Electron, React, TypeScript, Tailwind CSS, and typed IPC are active.
              </p>
            </div>
            {pingResult && !error ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                IPC Connected
              </span>
            ) : null}
          </div>

          {error ? (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          ) : null}

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3">
              <div className="flex items-center gap-1.5 font-medium text-zinc-700">
                <Cpu className="h-3.5 w-3.5 text-zinc-500" />
                Runtime Versions
              </div>
              <dl className="mt-2 space-y-1 text-zinc-600">
                <div className="flex justify-between">
                  <dt>Electron</dt>
                  <dd className="font-mono text-zinc-900">{appInfo?.electronVersion ?? '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Chromium</dt>
                  <dd className="font-mono text-zinc-900">{appInfo?.chromeVersion ?? '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Node.js</dt>
                  <dd className="font-mono text-zinc-900">{appInfo?.nodeVersion ?? '—'}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3">
              <div className="flex items-center gap-1.5 font-medium text-zinc-700">
                <ShieldCheck className="h-3.5 w-3.5 text-zinc-500" />
                IPC &amp; Platform
              </div>
              <dl className="mt-2 space-y-1 text-zinc-600">
                <div className="flex justify-between">
                  <dt>Platform</dt>
                  <dd className="font-mono text-zinc-900">
                    {appInfo ? `${appInfo.platform} (${appInfo.arch})` : '—'}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Echo</dt>
                  <dd className="font-mono text-zinc-900">{pingResult?.echo ?? '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>App Version</dt>
                  <dd className="font-mono text-zinc-900">{appInfo?.version ?? '—'}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}