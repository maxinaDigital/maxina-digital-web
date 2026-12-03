'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  CLIENTS,
  DOCUMENTS,
  INTEGRATIONS,
  PROPERTIES,
  STATUS_LABEL,
  addDays,
  buildDay,
  buildSteps,
  fmtDate,
  fmtSize,
  fmtStamp,
  integrationById,
  nowStamp,
  propertyById,
  seedActivity,
  type Activity,
  type Dest,
  type FileRecord,
  type Status,
} from './data';

type CellState = Status | 'missing';
type Filter = 'all' | CellState;
type Tab = 'matrix' | 'list' | 'activity';
type UploadTarget = { propertyId: string; integrationId: string; replaceId?: string };

const SEVERITY: Record<CellState, number> = { ok: 0, processing: 1, warning: 2, missing: 3, error: 4 };

// ── per-status styles (full class names so Tailwind picks them up) ──
const DOT: Record<CellState, string> = {
  ok: 'bg-emerald-500',
  processing: 'bg-sky-500',
  warning: 'bg-amber-500',
  error: 'bg-red-500',
  missing: 'bg-slate-400',
};
const BADGE: Record<CellState, string> = {
  ok: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  processing: 'bg-sky-50 text-sky-700 ring-sky-200',
  warning: 'bg-amber-50 text-amber-800 ring-amber-200',
  error: 'bg-red-50 text-red-700 ring-red-200',
  missing: 'bg-slate-100 text-slate-600 ring-slate-300',
};
const CELL_BG: Record<CellState, string> = {
  ok: 'bg-emerald-50/50',
  processing: 'bg-sky-50/60',
  warning: 'bg-amber-50/60',
  error: 'bg-red-50/70',
  missing: 'bg-white',
};
const HEAD_BAR: Record<CellState, string> = {
  ok: 'border-t-emerald-500',
  processing: 'border-t-sky-500',
  warning: 'border-t-amber-500',
  error: 'border-t-red-500',
  missing: 'border-t-slate-400',
};
const LABEL: Record<CellState, string> = { ...STATUS_LABEL, missing: 'Missing' };

function worst(states: CellState[]): CellState {
  return states.reduce<CellState>((w, s) => (SEVERITY[s] > SEVERITY[w] ? s : w), 'ok');
}

function localToday() {
  const n = new Date();
  const p = (x: number) => String(x).padStart(2, '0');
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
}

// ── icons ────────────────────────────────────────────────────────────────
type IP = { className?: string };
const Svg = ({ className = 'h-4 w-4', children }: IP & { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    {children}
  </svg>
);
const UploadIcon = (p: IP) => <Svg {...p}><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></Svg>;
const ReuploadIcon = (p: IP) => <Svg {...p}><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8m0-5v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16m0 5v-5h5" /></Svg>;
const TrashIcon = (p: IP) => <Svg {...p}><path d="M4 7h16M10 11v6m4-6v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></Svg>;
const DownloadIcon = (p: IP) => <Svg {...p}><path d="M12 4v12m0 0-4-4m4 4 4-4M4 18v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1" /></Svg>;
const XIcon = (p: IP) => <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>;
const ChevL = (p: IP) => <Svg {...p}><path d="m15 18-6-6 6-6" /></Svg>;
const ChevR = (p: IP) => <Svg {...p}><path d="m9 18 6-6-6-6" /></Svg>;
const SearchIcon = (p: IP) => <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>;
const DocIcon = (p: IP) => <Svg {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></Svg>;
const CheckIcon = (p: IP) => <Svg {...p}><path d="m5 12 5 5 9-10" /></Svg>;
const RefreshIcon = (p: IP) => <Svg {...p}><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" /></Svg>;
const PlusIcon = (p: IP) => <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>;

function StatusIcon({ state, className = 'h-3.5 w-3.5' }: { state: CellState; className?: string }) {
  if (state === 'processing')
    return <span className={`${className} inline-block shrink-0 animate-spin rounded-full border-2 border-sky-200 border-t-sky-600`} aria-hidden />;
  return <span className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${DOT[state]}`} aria-hidden />;
}

function Badge({ state }: { state: CellState }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${BADGE[state]}`}>
      <StatusIcon state={state} className="h-3 w-3" />
      {LABEL[state]}
    </span>
  );
}

function DestTag({ dest }: { dest: Dest }) {
  return (
    <span className={`rounded px-1.5 py-px text-[10px] font-semibold tracking-wide ${dest === 'SUN' ? 'bg-pas-navy/10 text-pas-navy' : 'bg-pas-teal/15 text-pas-teal-dk'}`}>
      {dest}
    </span>
  );
}

const btn =
  'inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pas-teal disabled:cursor-not-allowed disabled:opacity-50';
const btnPrimary = `${btn} bg-pas-navy text-white hover:bg-pas-navy-dk`;
const btnGhost = `${btn} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;
const btnDanger = `${btn} bg-red-600 text-white hover:bg-red-700`;

// ─────────────────────────────────────────────────────────────────────────
export default function Portal() {
  // Read the date in the browser so it isn't frozen at build time.
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(localToday()), []);
  if (!today)
    return <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading portal…</div>;
  return <PortalInner today={today} />;
}

function PortalInner({ today }: { today: string }) {
  const liveDate = addDays(today, -1);
  const [clientId, setClientId] = useState(CLIENTS[0].id);
  const [date, setDate] = useState(liveDate);
  const [tab, setTab] = useState<Tab>('matrix');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [destFilter, setDestFilter] = useState<'all' | Dest>('all');
  const [store, setStore] = useState<Record<string, FileRecord[]>>({});
  const [actStore, setActStore] = useState<Record<string, Activity[]>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [upload, setUpload] = useState<UploadTarget | null>(null);
  const [toDelete, setToDelete] = useState<FileRecord | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState(nowStamp());

  const key = `${clientId}|${date}`;
  const base = useMemo(() => buildDay(clientId, date, date === liveDate), [clientId, date, liveDate]);
  const files = store[key] ?? base;
  const baseActs = useMemo(() => seedActivity(base), [base]);
  const acts = actStore[key] ?? baseActs;

  const filesRef = useRef(files);
  const actsRef = useRef(acts);
  useEffect(() => {
    filesRef.current = files;
    actsRef.current = acts;
  });

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 3500);
  };

  const commit = (nextFiles: FileRecord[], newActs: Activity[] = []) => {
    setStore((s) => ({ ...s, [key]: nextFiles }));
    if (newActs.length) setActStore((s) => ({ ...s, [key]: [...newActs, ...(s[key] ?? actsRef.current)] }));
  };

  // Simulates the dataflows/workflows running in the background.
  const hasProcessing = files.some((f) => f.status === 'processing');
  useEffect(() => {
    if (!hasProcessing) return;
    const t = window.setInterval(() => {
      const done: Activity[] = [];
      const next = filesRef.current.map((f) => {
        if (f.status !== 'processing' || Math.random() < 0.5) return f;
        const i = f.steps.findIndex((s) => s.state === 'running');
        const steps = f.steps.map((s, j) =>
          j === i ? { ...s, state: 'done' as const, at: nowStamp() } : j === i + 1 ? { ...s, state: 'running' as const } : s,
        );
        const finished = i === steps.length - 1;
        if (finished)
          done.push({ id: `p-${f.id}-${Date.now()}`, at: nowStamp(), user: 'system', action: 'processed', fileName: f.name, propertyId: f.propertyId, integrationId: f.integrationId });
        return { ...f, steps, status: finished ? ('ok' as const) : f.status };
      });
      commit(next, done);
    }, 2500);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasProcessing, key]);

  // ── derived ──
  const integrations = INTEGRATIONS.filter((i) => destFilter === 'all' || i.dest.includes(destFilter));
  const q = search.trim().toLowerCase();
  const matches = (f: FileRecord) =>
    (filter === 'all' || f.status === filter) && (!q || f.name.toLowerCase().includes(q));

  const cellFiles = (pid: string, iid: string) => files.filter((f) => f.propertyId === pid && f.integrationId === iid);
  const cellState = (pid: string, iid: string): CellState => {
    const fs = cellFiles(pid, iid);
    return fs.length ? worst(fs.map((f) => f.status)) : 'missing';
  };

  const missingCells = PROPERTIES.flatMap((p) =>
    p.integrations.filter((iid) => integrations.some((i) => i.id === iid) && !cellFiles(p.id, iid).length).map((iid) => ({ p, iid })),
  );
  const visibleFiles = files.filter((f) => integrations.some((i) => i.id === f.integrationId));
  const counts = {
    all: visibleFiles.length,
    ok: visibleFiles.filter((f) => f.status === 'ok').length,
    processing: visibleFiles.filter((f) => f.status === 'processing').length,
    warning: visibleFiles.filter((f) => f.status === 'warning').length,
    error: visibleFiles.filter((f) => f.status === 'error').length,
    missing: missingCells.length,
  };

  const selected = files.find((f) => f.id === selectedId) ?? null;

  // ── actions ──
  const doDelete = (f: FileRecord) => {
    commit(
      files.filter((x) => x.id !== f.id),
      [{ id: `d-${f.id}-${Date.now()}`, at: nowStamp(), user: 'demo.user', action: 'delete', fileName: f.name, propertyId: f.propertyId, integrationId: f.integrationId }],
    );
    setToDelete(null);
    setSelectedId(null);
    notify(`${f.name} was deleted. It will not be loaded into SUN/EPM.`);
  };

  const doUpload = (target: UploadTarget, file: { name: string; size: number }) => {
    const integ = integrationById(target.integrationId);
    const stamp = nowStamp();
    const { steps } = buildSteps(integ.dest, 'processing', stamp, Math.random, undefined, 1);
    const prev = target.replaceId ? files.find((f) => f.id === target.replaceId) : undefined;
    const rec: FileRecord = {
      id: prev?.id ?? `u-${Date.now()}`,
      date,
      propertyId: target.propertyId,
      integrationId: target.integrationId,
      name: file.name,
      sizeKb: file.size / 1024,
      rows: 0,
      uploadedAt: stamp,
      uploadedBy: 'demo.user',
      channel: 'Manual',
      status: 'processing',
      steps,
      version: (prev?.version ?? 0) + 1,
    };
    const next = prev ? files.map((f) => (f.id === prev.id ? rec : f)) : [...files, rec];
    commit(next, [
      {
        id: `u-${rec.id}-${Date.now()}`,
        at: stamp,
        user: 'demo.user',
        action: prev ? 'reupload' : 'upload',
        fileName: rec.name,
        propertyId: rec.propertyId,
        integrationId: rec.integrationId,
        note: prev ? `Replaces ${prev.name} (v${prev.version})` : undefined,
      },
    ]);
    setUpload(null);
    if (prev) setSelectedId(rec.id);
    notify(prev ? `File re-uploaded. Reprocessing ${rec.name}…` : `${rec.name} received. Starting processing…`);
  };

  const changeDate = (d: string) => {
    if (!d || d > liveDate) return;
    setDate(d);
    setSelectedId(null);
  };

  // ── render ──
  return (
    <div className="portal-light flex min-h-screen flex-1 flex-col bg-pas-bg font-sans text-[13px] text-slate-800">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="h-1 bg-gradient-to-r from-pas-navy via-pas-navy to-pas-teal" aria-hidden />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 py-3 pl-4 pr-16" /* pr-16: espacio para el botón "More" del widget de Mingle */>
          <div className="flex items-center gap-3">
            <Image src="/pas-logo-160.png" alt="PAS" width={40} height={40} priority className="h-10 w-10 object-contain" />
            <div>
              <h1 className="text-base font-semibold leading-tight text-pas-navy">PAS Integrations</h1>
              <p className="text-xs text-slate-500">Source files → SUN · EPM</p>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-500">
            Client
            <select
              value={clientId}
              onChange={(e) => {
                setClientId(e.target.value);
                setSelectedId(null);
              }}
              className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-800"
            >
              {CLIENTS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center gap-1 text-xs text-slate-500">
            <span className="mr-1">Business date</span>
            <button className={`${btnGhost} px-2`} onClick={() => changeDate(addDays(date, -1))} aria-label="Previous day">
              <ChevL />
            </button>
            <input
              type="date"
              value={date}
              max={liveDate}
              onChange={(e) => changeDate(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm text-slate-800"
            />
            <button className={`${btnGhost} px-2`} onClick={() => changeDate(addDays(date, 1))} disabled={date >= liveDate} aria-label="Next day">
              <ChevR />
            </button>
            {date !== liveDate && (
              <button className={`${btnGhost} ml-1`} onClick={() => changeDate(liveDate)}>
                Latest
              </button>
            )}
          </div>

          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-xs text-slate-500 sm:inline">Updated {fmtStamp(lastSync)}</span>
            <button
              className={btnGhost}
              onClick={() => {
                setLastSync(nowStamp());
                notify('Status refreshed from the dataflows.');
              }}
            >
              <RefreshIcon /> Refresh
            </button>
            <button className={btnPrimary} onClick={() => setUpload({ propertyId: PROPERTIES[0].id, integrationId: PROPERTIES[0].integrations[0] })}>
              <UploadIcon /> Upload file
            </button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
        {/* KPIs */}
        <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6" aria-label="Daily summary">
          {(
            [
              ['all', 'Files received', 'text-slate-900'],
              ['ok', 'Processed', 'text-emerald-700'],
              ['processing', 'Processing', 'text-sky-700'],
              ['warning', 'With warnings', 'text-amber-700'],
              ['error', 'Errors', 'text-red-700'],
              ['missing', 'Missing', 'text-slate-600'],
            ] as const
          ).map(([k, label, color]) => (
            <button
              key={k}
              onClick={() => setFilter(filter === k ? 'all' : k)}
              aria-pressed={filter === k}
              className={`rounded-lg border bg-white px-3 py-2.5 text-left transition hover:border-pas-teal ${filter === k && k !== 'all' ? 'border-pas-teal ring-2 ring-pas-teal/20' : 'border-slate-200'}`}
            >
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                {k !== 'all' && <StatusIcon state={k} className="h-3 w-3" />}
                {label}
              </div>
              <div className={`mt-0.5 text-2xl font-semibold tabular-nums ${color}`}>{counts[k]}</div>
            </button>
          ))}
        </section>

        {/* Main panel */}
        <section className="flex min-h-0 flex-col rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-2">
            <div role="tablist" className="flex rounded-md bg-slate-100 p-0.5">
              {(
                [
                  ['matrix', 'Matrix'],
                  ['list', 'File list'],
                  ['activity', 'Activity'],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  role="tab"
                  aria-selected={tab === k}
                  onClick={() => setTab(k)}
                  className={`rounded px-3 py-1 text-sm font-medium ${tab === k ? 'bg-white text-pas-navy shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <span className="ml-1 text-xs text-slate-500">{fmtDate(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span>

            <div className="ml-auto flex flex-wrap items-center gap-2">
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search files…"
                  className="w-48 rounded-md border border-slate-300 py-1.5 pl-8 pr-2 text-sm"
                />
              </div>
              <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)} className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm" aria-label="Status">
                <option value="all">All statuses</option>
                <option value="error">Error</option>
                <option value="warning">Warnings</option>
                <option value="processing">Processing</option>
                <option value="ok">Processed</option>
                <option value="missing">Missing</option>
              </select>
              <div className="flex rounded-md border border-slate-300 text-sm" role="group" aria-label="Destination">
                {(['all', 'SUN', 'EPM'] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDestFilter(d)}
                    aria-pressed={destFilter === d}
                    className={`px-2.5 py-1 first:rounded-l-md last:rounded-r-md ${destFilter === d ? 'bg-pas-navy text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                  >
                    {d === 'all' ? 'All' : d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {tab === 'matrix' && (
            <div className="max-h-[68vh] overflow-auto">
              <table className="w-full border-separate border-spacing-0">
                <thead>
                  <tr>
                    <th className="sticky left-0 top-0 z-30 min-w-44 border-b border-r border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-600">
                      Property / Integration
                    </th>
                    {integrations.map((integ) => {
                      const states = PROPERTIES.filter((p) => p.integrations.includes(integ.id)).map((p) => cellState(p.id, integ.id));
                      const w = worst(states);
                      const okCount = states.filter((s) => s === 'ok').length;
                      return (
                        <th
                          key={integ.id}
                          className={`sticky top-0 z-20 min-w-52 border-b border-r border-t-4 border-slate-200 bg-slate-50 px-3 py-2 text-left align-top font-normal ${HEAD_BAR[w]}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-900">{integ.name}</span>
                            <span className="flex gap-1">
                              {integ.dest.map((d) => (
                                <DestTag key={d} dest={d} />
                              ))}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center justify-between text-[11px] text-slate-500">
                            <span>{integ.system}</span>
                            <span title="Properties without issues">
                              {okCount}/{states.length} OK
                            </span>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {PROPERTIES.map((p) => {
                    const pf = files.filter((f) => f.propertyId === p.id);
                    const errs = pf.filter((f) => f.status === 'error').length;
                    return (
                      <tr key={p.id}>
                        <th className="sticky left-0 z-10 border-b border-r border-slate-200 bg-white px-3 py-2 text-left align-top font-normal">
                          <div className="text-sm font-semibold text-slate-900">
                            {p.code} – {p.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500">
                            {pf.length} files
                            {errs > 0 && <span className="ml-1 font-medium text-red-600">· {errs} with errors</span>}
                          </div>
                        </th>
                        {integrations.map((integ) => {
                          if (!p.integrations.includes(integ.id))
                            return (
                              <td
                                key={integ.id}
                                className="border-b border-r border-slate-200 bg-[repeating-linear-gradient(135deg,#f1f5f9_0,#f1f5f9_6px,#e2e8f0_6px,#e2e8f0_7px)] px-3 py-2 align-top text-[11px] text-slate-400"
                              >
                                N/A
                              </td>
                            );
                          const all = cellFiles(p.id, integ.id);
                          const state: CellState = all.length ? worst(all.map((f) => f.status)) : 'missing';
                          const shown = filter === 'missing' ? [] : all.filter(matches);
                          const dim = filter !== 'all' && (filter === 'missing' ? state !== 'missing' : shown.length === 0) || (q && shown.length === 0);
                          return (
                            <td key={integ.id} className={`border-b border-r border-slate-200 px-2 py-1.5 align-top ${CELL_BG[state]} ${dim ? 'opacity-40' : ''}`}>
                              {state === 'missing' ? (
                                <div className="mb-1 rounded border border-dashed border-amber-400 bg-amber-50/60 px-2 py-1.5 text-[11px] text-amber-800">
                                  Missing file · expected by {integ.expectedBy}
                                </div>
                              ) : (
                                <ul className="space-y-0.5">
                                  {shown.map((f) => (
                                    <li key={f.id} className="group flex items-center gap-1.5 rounded px-1 py-0.5 hover:bg-white">
                                      <StatusIcon state={f.status} />
                                      <button
                                        onClick={() => setSelectedId(f.id)}
                                        title={`${f.name} — ${STATUS_LABEL[f.status]}`}
                                        className={`min-w-0 flex-1 truncate text-left text-xs underline-offset-2 hover:underline ${f.status === 'error' ? 'font-medium text-red-700' : 'text-slate-700'}`}
                                      >
                                        {f.name}
                                      </button>
                                      <span className="flex shrink-0 gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
                                        <button onClick={() => setUpload({ propertyId: p.id, integrationId: integ.id, replaceId: f.id })} className="rounded p-0.5 text-slate-500 hover:bg-slate-100 hover:text-pas-navy" title="Re-upload" aria-label={`Re-upload ${f.name}`}>
                                          <ReuploadIcon className="h-3.5 w-3.5" />
                                        </button>
                                        <button onClick={() => setToDelete(f)} className="rounded p-0.5 text-slate-500 hover:bg-slate-100 hover:text-red-700" title="Delete" aria-label={`Delete ${f.name}`}>
                                          <TrashIcon className="h-3.5 w-3.5" />
                                        </button>
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                              <button
                                onClick={() => setUpload({ propertyId: p.id, integrationId: integ.id })}
                                className="mt-1 inline-flex items-center gap-1 rounded px-1 text-[11px] font-medium text-pas-teal-dk hover:bg-pas-teal/10"
                              >
                                <PlusIcon className="h-3 w-3" /> Upload file
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'list' && (
            <FileTable
              files={visibleFiles.filter((f) => filter !== 'missing' && matches(f))}
              missing={filter === 'missing' || filter === 'all' ? missingCells : []}
              onOpen={setSelectedId}
              onReupload={(f) => setUpload({ propertyId: f.propertyId, integrationId: f.integrationId, replaceId: f.id })}
              onDelete={setToDelete}
              onUpload={(pid, iid) => setUpload({ propertyId: pid, integrationId: iid })}
            />
          )}

          {tab === 'activity' && <ActivityList acts={acts} />}
        </section>

        {/* Bottom: documents + legend */}
        <section className="grid gap-3 lg:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white lg:col-span-2">
            <h2 className="border-b border-slate-200 px-3 py-2 text-sm font-semibold text-pas-navy">Documents & procedures</h2>
            <ul className="grid gap-x-4 px-3 py-2 sm:grid-cols-2">
              {DOCUMENTS.map((d) => (
                <li key={d.name}>
                  <button onClick={() => notify("Demo: the document would open from the client's repository.")} className="flex w-full items-center gap-2 rounded px-1 py-1.5 text-left hover:bg-slate-50">
                    <DocIcon className="h-4 w-4 shrink-0 text-pas-teal-dk" />
                    <span className="min-w-0 flex-1 truncate text-xs text-slate-700">{d.name}</span>
                    <span className="shrink-0 text-[10px] uppercase text-slate-400">
                      {d.type} · {fmtDate(d.updated, { day: '2-digit', month: 'short' })}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white">
            <h2 className="border-b border-slate-200 px-3 py-2 text-sm font-semibold text-pas-navy">Legend</h2>
            <ul className="space-y-1.5 px-3 py-2 text-xs text-slate-600">
              <li className="flex items-center gap-2"><StatusIcon state="ok" /> Processed and loaded into destination</li>
              <li className="flex items-center gap-2"><StatusIcon state="processing" /> Processing (dataflow / workflow running)</li>
              <li className="flex items-center gap-2"><StatusIcon state="warning" /> Loaded with warnings, review</li>
              <li className="flex items-center gap-2"><StatusIcon state="error" /> Error: fix and re-upload</li>
              <li className="flex items-center gap-2"><span className="inline-block h-2.5 w-4 rounded-sm border border-dashed border-amber-500" /> Expected file has not arrived</li>
              <li className="flex items-center gap-2"><span className="inline-block h-2.5 w-4 rounded-sm bg-[repeating-linear-gradient(135deg,#f1f5f9_0,#f1f5f9_2px,#cbd5e1_2px,#cbd5e1_3px)]" /> Integration does not apply to the property</li>
              <li className="flex items-center gap-2 pt-1"><DestTag dest="SUN" /> <DestTag dest="EPM" /> Integration destination system</li>
            </ul>
          </div>
        </section>
      </main>

      {selected && (
        <FileDrawer
          file={selected}
          onClose={() => setSelectedId(null)}
          onReupload={() => setUpload({ propertyId: selected.propertyId, integrationId: selected.integrationId, replaceId: selected.id })}
          onDelete={() => setToDelete(selected)}
          onDownload={() => notify('Demo: the original file would be downloaded here.')}
        />
      )}

      {upload && (
        <UploadModal
          target={upload}
          replacing={upload.replaceId ? files.find((f) => f.id === upload.replaceId) : undefined}
          onClose={() => setUpload(null)}
          onSubmit={doUpload}
        />
      )}

      {toDelete && (
        <Modal title="Delete file" onClose={() => setToDelete(null)}>
          <p className="text-sm text-slate-600">
            Delete <span className="font-semibold text-slate-900">{toDelete.name}</span> from{' '}
            {propertyById(toDelete.propertyId).name} / {integrationById(toDelete.integrationId).name}?
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Its processing will stop and it will not be loaded into {integrationById(toDelete.integrationId).dest.join(' or ')}. This action cannot be undone.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <button className={btnGhost} onClick={() => setToDelete(null)}>
              Cancel
            </button>
            <button className={btnDanger} onClick={() => doDelete(toDelete)}>
              <TrashIcon /> Delete
            </button>
          </div>
        </Modal>
      )}

      {toast && (
        <div role="status" className="fixed left-1/2 top-4 z-[60] -translate-x-1/2 max-w-sm rounded-lg bg-pas-navy px-4 py-2.5 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

// ── File list ────────────────────────────────────────────────────────
function FileTable({
  files,
  missing,
  onOpen,
  onReupload,
  onDelete,
  onUpload,
}: {
  files: FileRecord[];
  missing: { p: { id: string; code: string; name: string }; iid: string }[];
  onOpen: (id: string) => void;
  onReupload: (f: FileRecord) => void;
  onDelete: (f: FileRecord) => void;
  onUpload: (pid: string, iid: string) => void;
}) {
  const sorted = [...files].sort((a, b) => SEVERITY[b.status] - SEVERITY[a.status] || b.uploadedAt.localeCompare(a.uploadedAt));
  const th = 'sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-600';
  const td = 'whitespace-nowrap border-b border-slate-100 px-3 py-2 align-middle';
  return (
    <div className="max-h-[68vh] overflow-auto">
      <table className="w-full min-w-[1000px] border-separate border-spacing-0 text-xs">
        <thead>
          <tr>
            <th className={th}>Status</th>
            <th className={th}>File</th>
            <th className={th}>Property</th>
            <th className={th}>Integration</th>
            <th className={th}>Destination</th>
            <th className={th}>Received</th>
            <th className={th}>Channel</th>
            <th className={`${th} text-right`}>Size</th>
            <th className={`${th} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {missing.map(({ p, iid }) => {
            const integ = integrationById(iid);
            return (
              <tr key={`m-${p.id}-${iid}`} className="bg-amber-50/40">
                <td className={td}><Badge state="missing" /></td>
                <td className={`${td} italic text-slate-500`}>Expected by {integ.expectedBy}</td>
                <td className={td}>{p.code} – {p.name}</td>
                <td className={td}>{integ.name}</td>
                <td className={td}><span className="flex gap-1">{integ.dest.map((d) => <DestTag key={d} dest={d} />)}</span></td>
                <td className={td}>—</td>
                <td className={td}>—</td>
                <td className={td} />
                <td className={`${td} text-right`}>
                  <button onClick={() => onUpload(p.id, iid)} className="inline-flex items-center gap-1 rounded px-2 py-1 font-medium text-pas-teal-dk hover:bg-pas-teal/10">
                    <UploadIcon className="h-3.5 w-3.5" /> Upload
                  </button>
                </td>
              </tr>
            );
          })}
          {sorted.map((f) => {
            const integ = integrationById(f.integrationId);
            const p = propertyById(f.propertyId);
            return (
              <tr key={f.id} className="cursor-pointer hover:bg-slate-50" onClick={() => onOpen(f.id)}>
                <td className={td}><Badge state={f.status} /></td>
                <td className={`${td} max-w-72`}>
                  <div className="truncate font-medium text-slate-800">{f.name}</div>
                  {f.message && <div className={`truncate ${f.status === 'error' ? 'text-red-600' : 'text-amber-700'}`}>{f.message}</div>}
                </td>
                <td className={td}>{p.code} – {p.name}</td>
                <td className={td}>{integ.name}</td>
                <td className={td}><span className="flex gap-1">{integ.dest.map((d) => <DestTag key={d} dest={d} />)}</span></td>
                <td className={`${td} whitespace-nowrap tabular-nums`}>{fmtStamp(f.uploadedAt)}</td>
                <td className={td}>{f.channel}</td>
                <td className={`${td} text-right tabular-nums`}>{fmtSize(f.sizeKb)}</td>
                <td className={`${td} text-right`} onClick={(e) => e.stopPropagation()}>
                  <span className="inline-flex gap-1">
                    <button onClick={() => onReupload(f)} className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-pas-navy" title="Re-upload" aria-label={`Re-upload ${f.name}`}>
                      <ReuploadIcon />
                    </button>
                    <button onClick={() => onDelete(f)} className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-red-700" title="Delete" aria-label={`Delete ${f.name}`}>
                      <TrashIcon />
                    </button>
                  </span>
                </td>
              </tr>
            );
          })}
          {!sorted.length && !missing.length && (
            <tr>
              <td colSpan={9} className="px-3 py-10 text-center text-sm text-slate-500">No files match the current filters.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// ── Activity ───────────────────────────────────────────────────────────
const ACT_LABEL: Record<Activity['action'], [string, string]> = {
  upload: ['Uploaded', 'text-slate-700'],
  reupload: ['Re-uploaded', 'text-pas-navy'],
  delete: ['Deleted', 'text-slate-700'],
  error: ['Error in', 'text-red-700'],
  processed: ['Processed', 'text-emerald-700'],
};

function ActivityList({ acts }: { acts: Activity[] }) {
  return (
    <ol className="max-h-[68vh] divide-y divide-slate-100 overflow-auto">
      {acts.map((a) => {
        const [label, color] = ACT_LABEL[a.action];
        return (
          <li key={a.id} className="flex gap-3 px-3 py-2 text-xs">
            <span className="w-28 shrink-0 tabular-nums text-slate-500">{fmtStamp(a.at)}</span>
            <span className="min-w-0 flex-1">
              <span className="font-medium text-slate-800">{a.user}</span> <span className={color}>{label.toLowerCase()}</span>{' '}
              <span className="font-medium text-slate-800">{a.fileName}</span>{' '}
              <span className="text-slate-500">
                · {propertyById(a.propertyId).name} / {integrationById(a.integrationId).name}
              </span>
              {a.note && <div className={a.action === 'error' ? 'text-red-600' : 'text-slate-500'}>{a.note}</div>}
            </span>
          </li>
        );
      })}
      {!acts.length && <li className="px-3 py-10 text-center text-sm text-slate-500">No activity for this date.</li>}
    </ol>
  );
}

// ── File detail ───────────────────────────────────────────────────────
function FileDrawer({
  file,
  onClose,
  onReupload,
  onDelete,
  onDownload,
}: {
  file: FileRecord;
  onClose: () => void;
  onReupload: () => void;
  onDelete: () => void;
  onDownload: () => void;
}) {
  const integ = integrationById(file.integrationId);
  const prop = propertyById(file.propertyId);
  useEscape(onClose);
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/30" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Details for ${file.name}`}
        className="flex h-full w-full max-w-md flex-col bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 border-b border-slate-200 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500">
              {prop.code} – {prop.name} · {integ.name}
            </p>
            <h2 className="mt-0.5 break-all text-sm font-semibold text-slate-900">{file.name}</h2>
            <div className="mt-1.5"><Badge state={file.status} /></div>
          </div>
          <button onClick={onClose} className="rounded p-1 text-slate-500 hover:bg-slate-100" aria-label="Close">
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto px-4 py-4">
          {file.status === 'error' && file.message && (
            <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <p className="font-semibold">The file was not loaded</p>
              <p className="mt-1">{file.message}</p>
              <p className="mt-2 text-red-700">Fix the file in the source system and use <b>Re-upload</b>. If it is a mapping issue, contact the integration team.</p>
            </div>
          )}
          {file.status === 'warning' && file.message && (
            <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <p className="font-semibold">Loaded with warnings</p>
              <p className="mt-1">{file.message}</p>
            </div>
          )}

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            {(
              [
                ['Business date', fmtDate(file.date)],
                ['Received', fmtStamp(file.uploadedAt)],
                ['Uploaded by', file.uploadedBy],
                ['Channel', file.channel],
                ['Size', fmtSize(file.sizeKb)],
                ['Records', file.rows ? file.rows.toLocaleString('en-US') : '—'],
                ['Version', `v${file.version}`],
                ['Destination', integ.dest.join(' + ')],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt className="text-slate-500">{k}</dt>
                <dd className="font-medium text-slate-800">{v}</dd>
              </div>
            ))}
          </dl>

          <h3 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">Processing</h3>
          <ol className="relative ml-2 border-l border-slate-200">
            {file.steps.map((s) => (
              <li key={s.key} className="mb-3 ml-4 last:mb-0">
                <span
                  className={`absolute -left-[9px] flex h-[18px] w-[18px] items-center justify-center rounded-full ring-4 ring-white ${
                    s.state === 'done' ? 'bg-emerald-500 text-white' : s.state === 'failed' ? 'bg-red-500 text-white' : s.state === 'running' ? 'bg-sky-100' : 'bg-slate-200'
                  }`}
                >
                  {s.state === 'done' && <CheckIcon className="h-3 w-3" />}
                  {s.state === 'failed' && <XIcon className="h-3 w-3" />}
                  {s.state === 'running' && <StatusIcon state="processing" className="h-3 w-3" />}
                </span>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className={`font-medium ${s.state === 'waiting' ? 'text-slate-400' : s.state === 'failed' ? 'text-red-700' : 'text-slate-800'}`}>{s.label}</span>
                  <span className="shrink-0 tabular-nums text-slate-400">{s.at ? fmtStamp(s.at).slice(11) : s.state === 'waiting' ? 'pending' : s.state === 'running' ? 'running' : ''}</span>
                </div>
                {s.detail && <p className={`mt-0.5 text-xs ${s.state === 'failed' ? 'text-red-600' : 'text-amber-700'}`}>{s.detail}</p>}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-slate-200 px-4 py-3">
          <button className={btnPrimary} onClick={onReupload}>
            <ReuploadIcon /> Re-upload
          </button>
          <button className={btnGhost} onClick={onDownload}>
            <DownloadIcon /> Download
          </button>
          <button className={`${btnGhost} ml-auto text-red-700 hover:bg-red-50`} onClick={onDelete}>
            <TrashIcon /> Delete
          </button>
        </div>
      </aside>
    </div>
  );
}

// ── Upload ──────────────────────────────────────────────────────────────
function UploadModal({
  target,
  replacing,
  onClose,
  onSubmit,
}: {
  target: UploadTarget;
  replacing?: FileRecord;
  onClose: () => void;
  onSubmit: (t: UploadTarget, f: { name: string; size: number }) => void;
}) {
  const [propertyId, setPropertyId] = useState(target.propertyId);
  const [integrationId, setIntegrationId] = useState(target.integrationId);
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const prop = propertyById(propertyId);
  const locked = !!replacing;

  return (
    <Modal title={replacing ? 'Re-upload file' : 'Upload file'} onClose={onClose}>
      {replacing && (
        <p className="mb-3 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">
          This will replace <span className="font-medium text-slate-900">{replacing.name}</span> (v{replacing.version}) and rerun the full processing.
        </p>
      )}
      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs text-slate-600">
          Property
          <select
            disabled={locked}
            value={propertyId}
            onChange={(e) => {
              const p = propertyById(e.target.value);
              setPropertyId(p.id);
              if (!p.integrations.includes(integrationId)) setIntegrationId(p.integrations[0]);
            }}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm disabled:bg-slate-100"
          >
            {PROPERTIES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} – {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-slate-600">
          Integration
          <select
            disabled={locked}
            value={integrationId}
            onChange={(e) => setIntegrationId(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm disabled:bg-slate-100"
          >
            {prop.integrations.map((iid) => (
              <option key={iid} value={iid}>
                {integrationById(iid).name} → {integrationById(iid).dest.join('/')}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
        }}
        className={`mt-4 flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-8 text-center ${drag ? 'border-pas-teal bg-pas-teal/10' : 'border-slate-300 bg-slate-50'}`}
      >
        <UploadIcon className="h-7 w-7 text-slate-400" />
        {file ? (
          <p className="mt-2 text-sm">
            <span className="font-medium text-slate-900">{file.name}</span> <span className="text-slate-500">· {fmtSize(file.size / 1024)}</span>
          </p>
        ) : (
          <p className="mt-2 text-sm text-slate-600">Drag the file here or</p>
        )}
        <button type="button" onClick={() => inputRef.current?.click()} className="mt-2 text-sm font-medium text-pas-teal-dk hover:underline">
          {file ? 'Choose another file' : 'browse your computer'}
        </button>
        <input ref={inputRef} type="file" accept=".csv,.txt,.xml,.xlsx,.xls,.TXT" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <p className="mt-3 text-[11px] text-slate-400">CSV, TXT, XML or Excel · Demo: the file never leaves your browser</p>
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <button className={btnGhost} onClick={onClose}>
          Cancelar
        </button>
        <button className={btnPrimary} disabled={!file} onClick={() => file && onSubmit({ propertyId, integrationId, replaceId: replacing?.id }, file)}>
          <UploadIcon /> {replacing ? 'Re-upload & reprocess' : 'Upload & process'}
        </button>
      </div>
    </Modal>
  );
}

// ── UI helpers ─────────────────────────────────────────────────────────
function useEscape(fn: () => void) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && ref.current();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEscape(onClose);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <button onClick={onClose} className="rounded p-1 text-slate-500 hover:bg-slate-100" aria-label="Close">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
